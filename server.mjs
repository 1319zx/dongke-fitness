#!/usr/bin/env node
/* 动刻 DONGKE · 零依赖本地预览服务器
 * 用法：
 *   node server.mjs                      仅本机访问（127.0.0.1）
 *   node server.mjs --lan --open         允许同一 Wi-Fi / 局域网内的手机访问
 *   node server.mjs --port 4180          指定端口
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const portFlagIndex = args.indexOf('--port');
const PORT = Number(portFlagIndex >= 0 ? args[portFlagIndex + 1] : process.env.PORT) || 4173;
const LAN_MODE = args.includes('--lan') || process.env.HOST === '0.0.0.0';
const HOST = LAN_MODE ? '0.0.0.0' : (process.env.HOST || '127.0.0.1');
const OPEN_BROWSER = args.includes('--open');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.wav': 'audio/wav',
  '.webm': 'video/webm',
  '.ogg': 'audio/ogg',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8'
};

function openBrowser(url) {
  try {
    let command;
    let commandArgs;
    if (process.platform === 'win32') {
      command = 'cmd';
      commandArgs = ['/c', 'start', '', url];
    } else if (process.platform === 'darwin') {
      command = 'open';
      commandArgs = [url];
    } else {
      command = 'xdg-open';
      commandArgs = [url];
    }
    const child = spawn(command, commandArgs, { detached: true, stdio: 'ignore' });
    child.unref();
  } catch {
    /* 无法自动打开浏览器时，手动访问控制台打印的地址即可 */
  }
}

function lanAddresses() {
  const list = [];
  for (const entries of Object.values(os.networkInterfaces())) {
    for (const item of entries || []) {
      if (item.family === 'IPv4' && !item.internal && !item.address.startsWith('169.254.')) {
        list.push(item.address);
      }
    }
  }
  return [...new Set(list)];
}

const server = http.createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, `http://localhost:${PORT}`).pathname);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }
  if (pathname.endsWith('/')) pathname += 'index.html';
  const filePath = path.resolve(ROOT, '.' + pathname);
  const relative = path.relative(ROOT, filePath);
  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }
  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 · 页面没有找到');
      return;
    }
    const headers = {
      'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store',
      'Accept-Ranges': 'bytes'
    };
    /* 支持单段 Range 请求：让本地预览与 GitHub Pages 一样可以拖动音视频进度。 */
    const rangeHeader = req.headers.range;
    let start = 0;
    let end = stat.size - 1;
    let partial = false;
    if (typeof rangeHeader === 'string' && rangeHeader.trim()) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
      if (match && (match[1] || match[2])) {
        if (match[1]) {
          start = Number(match[1]);
          end = match[2] ? Number(match[2]) : stat.size - 1;
        } else {
          const suffixLength = Number(match[2]);
          start = Math.max(0, stat.size - suffixLength);
          end = stat.size - 1;
        }
        if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start >= stat.size || end < start) {
          res.writeHead(416, { 'Content-Range': `bytes */${stat.size}`, 'Content-Length': 0 });
          res.end();
          return;
        }
        end = Math.min(end, stat.size - 1);
        partial = true;
      }
    }
    headers['Content-Length'] = end - start + 1;
    if (partial) headers['Content-Range'] = `bytes ${start}-${end}/${stat.size}`;
    res.writeHead(partial ? 206 : 200, headers);
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    fs.createReadStream(filePath, { start, end }).pipe(res);
  });
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`端口 ${PORT} 已被占用，请关闭占用该端口的程序，或执行：node server.mjs --port 4180`);
  } else {
    console.error(err);
  }
  process.exitCode = 1;
});

server.listen(PORT, HOST, () => {
  const localUrl = `http://127.0.0.1:${PORT}/`;
  const ips = lanAddresses();
  console.log('');
  console.log('  动刻 DONGKE · 健身推荐小程序');
  console.log('  ─────────────────────────────────');
  console.log(`  本机地址：${localUrl}`);
  if (LAN_MODE) {
    console.log('');
    console.log('  📱 手机访问（手机与电脑连接同一 Wi-Fi）：');
    if (ips.length) {
      ips.forEach((ip) => console.log(`     http://${ip}:${PORT}/`));
    } else {
      console.log('     未检测到局域网 IP，请检查电脑是否已连接 Wi-Fi 或网线。');
    }
    console.log('');
    console.log('  提示：若手机打不开，请在 Windows 防火墙弹窗中允许 Node.js 访问“专用网络”。');
    console.log('        局域网 HTTP 地址可以正常训练和记录；PWA 安装与离线缓存需要 HTTPS 部署。');
    console.log('        仅本机预览时请改用：node server.mjs');
  }
  console.log('');
  console.log('  停止服务：按 Ctrl + C');
  console.log('');
  if (OPEN_BROWSER) openBrowser(localUrl);
});

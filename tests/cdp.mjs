/* 极简 Chrome DevTools Protocol 测试驱动（零第三方依赖，Node 22+）
 * 供本地端到端测试与截图使用，不参与应用运行。
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const DEFAULT_CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function launchBrowser(options = {}) {
  const port = options.port || 9333;
  const executable = [options.executable, process.env.BROWSER_PATH, DEFAULT_EDGE, DEFAULT_CHROME].find((p) => p && fs.existsSync(p));
  if (!executable) throw new Error('未找到 Edge 或 Chrome 浏览器，可通过 BROWSER_PATH 指定可执行文件路径');
  const profileDir = options.profileDir || path.resolve('.tmp-browser-profile');
  fs.mkdirSync(profileDir, { recursive: true });
  const proc = spawn(executable, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profileDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--disable-background-networking',
    '--disable-component-update',
    '--disable-features=Translate,MediaRouter',
    '--hide-scrollbars',
    '--mute-audio',
    '--autoplay-policy=no-user-gesture-required',
    '--window-size=1440,1000',
    'about:blank'
  ], { stdio: 'ignore' });

  const endpoint = `http://127.0.0.1:${port}`;
  let targets = null;
  for (let i = 0; i < 80; i++) {
    try {
      const res = await fetch(`${endpoint}/json/list`);
      if (res.ok) {
        targets = await res.json();
        if (targets.some((t) => t.type === 'page')) break;
      }
    } catch { /* 等待浏览器启动 */ }
    await sleep(150);
  }
  if (!targets) {
    proc.kill();
    throw new Error('浏览器在超时前没有启动');
  }
  const pageTarget = targets.find((t) => t.type === 'page');
  return new Browser(proc, pageTarget.webSocketDebuggerUrl, port, profileDir);
}

/* 连接一个已经启动的浏览器调试端口（用于由外部脚本启动的 Edge/Chrome） */
export async function attachBrowser(port = 9340) {
  const res = await fetch(`http://127.0.0.1:${port}/json/list`);
  if (!res.ok) throw new Error('调试端口无响应，请先启动带 --remote-debugging-port 的浏览器');
  const targets = await res.json();
  const pageTarget = targets.find((t) => t.type === 'page');
  if (!pageTarget) throw new Error('浏览器里没有可用页面');
  const browser = new Browser(null, pageTarget.webSocketDebuggerUrl, port, null);
  browser.shared = true;
  await browser.connect();
  return browser;
}

class Browser {
  constructor(proc, wsUrl, port, profileDir) {
    this.proc = proc;
    this.wsUrl = wsUrl;
    this.port = port;
    this.profileDir = profileDir;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
    this.errors = [];
    this.consoleErrors = [];
  }

  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', () => reject(new Error('无法连接浏览器调试端口')), { once: true });
    });
    this.ws.addEventListener('message', (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
        return;
      }
      if (msg.method === 'Runtime.exceptionThrown') {
        const d = msg.params.exceptionDetails;
        this.errors.push(d.exception?.description || d.text || '未知页面异常');
      }
      if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
        this.consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description ?? '').join(' '));
      }
      const arr = this.listeners.get(msg.method);
      if (arr) arr.slice().forEach((fn) => fn(msg.params));
    });
    await this.send('Page.enable');
    await this.send('Runtime.enable');
    await this.send('DOM.enable');
    return this;
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  once(method, timeout = 15000) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`等待事件超时：${method}`)), timeout);
      const handler = (params) => {
        clearTimeout(timer);
        const arr = this.listeners.get(method) || [];
        this.listeners.set(method, arr.filter((f) => f !== handler));
        resolve(params);
      };
      this.listeners.set(method, (this.listeners.get(method) || []).concat(handler));
    });
  }

  async viewport(width, height, options = {}) {
    await this.send('Emulation.setDeviceMetricsOverride', {
      width, height,
      deviceScaleFactor: options.dsf || 1,
      mobile: !!options.mobile,
      screenWidth: width,
      screenHeight: height
    });
    if (options.mobile) {
      await this.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    }
  }

  async goto(url) {
    const loaded = this.once('Page.loadEventFired', 20000).catch(() => null);
    await this.send('Page.navigate', { url });
    await loaded;
    await sleep(550);
  }

  async eval(expression) {
    const result = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text || '页面脚本执行失败');
    }
    return result.result.value;
  }

  async click(selector) {
    const ok = await this.eval(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return false; el.click(); return true; })()`);
    if (!ok) throw new Error(`找不到可点击元素：${selector}`);
    await sleep(250);
  }

  async clickAction(action, extra = '') {
    return this.click(`[data-action="${action}"]${extra}`);
  }

  async text(selector) {
    return this.eval(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); return el ? el.innerText : null; })()`);
  }

  async screenshot(file) {
    const result = await this.send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false });
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, Buffer.from(result.data, 'base64'));
    return file;
  }

  async setInput(selector, value) {
    const ok = await this.eval(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return false; el.focus(); el.value = ${JSON.stringify(String(value))}; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`);
    if (!ok) throw new Error(`找不到输入框：${selector}`);
  }

  async scrollView(top) {
    await this.eval(`(() => { const el = document.querySelector('#view'); if (el) el.scrollTop = ${Number(top)}; })()`);
    await sleep(200);
  }

  async close() {
    try { this.ws.close(); } catch { /* ignore */ }
    if (!this.shared) {
      try {
        await fetch(`http://127.0.0.1:${this.port}/json/close/${this.wsUrl.split('/').pop()}`, { method: 'PUT' }).catch(() => {});
      } catch { /* ignore */ }
      try { if (this.proc) this.proc.kill(); } catch { /* ignore */ }
    }
    await sleep(250);
  }
}

export { sleep };

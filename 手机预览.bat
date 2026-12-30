@echo off
chcp 65001 >nul
cd /d "%~dp0"
title 动刻 DONGKE - 手机预览

where node >nul 2>nul
if %errorlevel%==0 (
  echo 正在启动手机预览模式...
  echo 请让手机和电脑连接同一个 Wi-Fi，然后用手机浏览器输入下方显示的“http://192.168.x.x:4173/”地址。
  echo 如果 Windows 防火墙弹出提示，请允许 Node.js 访问“专用网络”。
  node server.mjs --lan --open
  goto :eof
)

where python >nul 2>nul
if %errorlevel%==0 (
  echo 未检测到 Node.js，改用 Python 启动局域网静态服务...
  echo 请让手机和电脑连接同一个 Wi-Fi，然后在手机浏览器输入 http://电脑IPv4地址:4173/
  echo 下方会列出电脑的 IPv4 地址：
  ipconfig | findstr /C:"IPv4"
  start "" /b powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Milliseconds 1000; Start-Process 'http://127.0.0.1:4173/'"
  python -m http.server 4173 --bind 0.0.0.0
  goto :eof
)

echo 未检测到 Node.js 或 Python，无法启动手机预览服务。
echo 请先安装 Node.js（建议 18 或更高版本），再重新双击本文件。
pause

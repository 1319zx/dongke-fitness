@echo off
chcp 65001 >nul
cd /d "%~dp0"
title 动刻 DONGKE - 本地预览

where node >nul 2>nul
if %errorlevel%==0 (
  echo 正在启动物刻本地预览...
  node server.mjs --open
  goto :eof
)

where python >nul 2>nul
if %errorlevel%==0 (
  echo 未检测到 Node.js，改用 Python 启动静态服务...
  start "" /b powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Milliseconds 1000; Start-Process 'http://127.0.0.1:4173/'"
  python -m http.server 4173 --bind 127.0.0.1
  goto :eof
)

echo 未检测到 Node.js 或 Python，将直接用浏览器打开本地文件。
echo 提示：直接打开时全部功能可用，但 PWA 离线安装需要在本地服务器下运行。
start "" "%~dp0index.html"

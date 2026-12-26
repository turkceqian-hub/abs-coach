@echo off
chcp 65001 >nul
title 腹肌訓練計畫 App - 本機與手機預覽伺服器
cd /d "%~dp0"
echo 正在啟動腹肌訓練計畫手機預覽伺服器...
echo 關閉此視窗即可停止伺服器。
echo.
node app\serve.mjs
pause

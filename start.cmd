@echo off
setlocal
chcp 65001 >nul
title Moxu AI
cd /d "%~dp0." || goto missing
set "PYTHONUTF8=1"
set "CW_DATA_DIR=%LOCALAPPDATA%\SongLiuyangContentWorkbench"
set "CW_WEB_DIST=%CD%\web\dist"
if not exist ".venv\Scripts\python.exe" goto missing
if not exist "web\dist\index.html" goto missing
".venv\Scripts\python.exe" "start_windows.py"
if errorlevel 1 goto failed
exit /b 0
:missing
echo Project files or dependencies missing. See README.md for setup.
:failed
pause
exit /b 1

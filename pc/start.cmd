@echo off
rem Double-click this on the PC. The first time it installs everything into this folder, which takes a while.
cd /d "%~dp0"
title Voices for Alter Vox
where uv >nul 2>nul
if errorlevel 1 (
  echo Getting uv, which installs Python and the rest...
  powershell -NoProfile -ExecutionPolicy Bypass -Command "irm https://astral.sh/uv/install.ps1 | iex"
  set "PATH=%USERPROFILE%\.local\bin;%PATH%"
)
if not exist .venv\ready-1 (
  echo Installing the voices. This can take some minutes...
  if not exist .venv\Scripts\python.exe uv venv --python 3.12 .venv || goto failed
  uv pip install --torch-backend=auto --overrides leave-out.txt -r requirements.txt || goto failed
  echo ready> .venv\ready-1
)
.venv\Scripts\python.exe server.py
echo The voices stopped.
pause
exit /b
:failed
echo That didn't work. Take a picture of this window and send it to Claude.
pause

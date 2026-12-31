@echo off
rem Double-click this to add Drama 3, after start.cmd has worked once. It downloads 24.6 GB.
cd /d "%~dp0"
title Drama 3 for Alter Vox
if not exist .venv\ready-1 (
  echo Open start.cmd first, and wait until its page with the code opens.
  goto end
)
uv pip install --python .venv\Scripts\python.exe "faster-drama3[server]==0.1.0" || goto failed
.venv\Scripts\python.exe -m faster_drama3 model pull drama-3 || goto failed
echo Done. Close the voice server if it is open, and open start.cmd again.
goto end
:failed
echo That didn't work. Open this again to go on where it stopped.
:end
pause

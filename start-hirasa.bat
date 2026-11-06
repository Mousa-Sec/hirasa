@echo off
REM Start Hirasa on Windows. Progress is saved to %APPDATA%\Hirasa\progress.json.
REM Keep this window open while you use Hirasa; close it to stop.
cd /d "%~dp0"
set PORT=5400
if not "%HIRASA_PORT%"=="" set PORT=%HIRASA_PORT%
where py >nul 2>nul && (set PY=py) || (set PY=python)
start "" http://localhost:%PORT%/
%PY% server.py --port %PORT%

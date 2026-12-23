@echo off
cd /d "%~dp0"
where py >nul 2>&1
if errorlevel 1 (python relay.py --grok) else (py -3 relay.py --grok)
pause

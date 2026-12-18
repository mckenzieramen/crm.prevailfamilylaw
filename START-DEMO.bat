@echo off
cd /d "%~dp0"
echo Starting Prevail Family Law CRM demo...
echo Open http://127.0.0.1:8080 in your browser after the server starts.
where py >nul 2>&1
if %errorlevel%==0 (
 py -3 app.py --demo
) else (
 python app.py --demo
)
pause

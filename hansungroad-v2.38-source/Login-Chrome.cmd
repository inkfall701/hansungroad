@echo off
setlocal
for %%C in ("%ProgramFiles%\Google\Chrome\Application\chrome.exe" "%LocalAppData%\Google\Chrome\Application\chrome.exe" "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe") do if exist "%%~C" (
 start "" "%%~C" "%~dp0dist\login.html"
 exit /b
)
echo Google Chrome not found. Open dist\login.html with Chrome.
pause

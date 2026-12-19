@echo off
setlocal
for %%C in ("%ProgramFiles%\Google\Chrome\Application\chrome.exe" "%LocalAppData%\Google\Chrome\Application\chrome.exe" "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe") do if exist "%%~C" (
 start "" "%%~C" "%~dp0dist\index.html"
 exit /b
)
echo Google Chrome not found. Open dist\index.html with Chrome.
pause

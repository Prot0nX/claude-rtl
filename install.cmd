@echo off
rem Claude RTL - install, customize, or re-apply after a Claude update.
rem Double-click this file. Passes any arguments to Patch-ClaudeRTL.ps1
rem (e.g. install.cmd -Font "Yekan Bakh" -Preset full-fa -Silent).

setlocal EnableExtensions
set "CRTL_ARGS=%*"
if defined CRTL_ARGS (
    setlocal EnableDelayedExpansion
    echo !CRTL_ARGS!| findstr /I "\-DryRun \-Status" >nul 2>&1
    if not errorlevel 1 (
        endlocal
        goto run
    )
    endlocal
)

net session >nul 2>&1
if errorlevel 1 (
    if not defined CRTL_ARGS (
        powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
    ) else (
        powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -ArgumentList $env:CRTL_ARGS -Verb RunAs"
    )
    exit /b
)

:run
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0Patch-ClaudeRTL.ps1" %*
echo.
pause

@echo off
rem Claude RTL - graphical installer & live previewer.
rem Double-click this file to open the desktop GUI installer.

where node >nul 2>&1
if errorlevel 1 (
    echo Node.js 18+ is required on PATH. Download from https://nodejs.org
    pause
    exit /b 1
)

node "%~dp0tools\gui-installer.js" %*
if errorlevel 1 (
    echo.
    pause
)

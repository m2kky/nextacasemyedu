@echo off
echo Stopping any running processes...
taskkill /f /im node.exe 2>nul

echo Cleaning build directories...
if exist .next (
    echo Removing .next directory...
    rmdir /s /q .next 2>nul
    timeout /t 2 /nobreak >nul
)

if exist out (
    echo Removing out directory...
    rmdir /s /q out 2>nul
)

echo Building project...
npm run build

if %errorlevel% equ 0 (
    echo Build successful!
) else (
    echo Build failed!
)

pause
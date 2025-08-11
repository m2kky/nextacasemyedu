@echo off
echo Cleaning previous build...
if exist .next rmdir /s /q .next
if exist out rmdir /s /q out

echo Building Next.js app...
npx next build

echo Build completed!
pause
@echo off
REM Clean build script for Next.js
echo Cleaning build cache...
rmdir /s /q .next 2>nul
rmdir /s /q out 2>nul
echo Building...
call npm run build


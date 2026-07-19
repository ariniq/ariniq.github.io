@echo off
REM ARINIQ 로컬 실행 (Windows)
title ARINIQ Local Server
echo.
echo   🌿 ARINIQ 로컬 서버 시작...
echo.
echo   📍 http://localhost:8000
echo   종료: Ctrl+C
echo.

start http://localhost:8000
python -m http.server 8000
pause

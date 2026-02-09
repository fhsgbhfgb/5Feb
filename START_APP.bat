@echo off
title StutterSense Launcher
echo.
echo ============================================
echo   StutterSense - Starting Application...
echo ============================================
echo.

cd /d "d:\SD\Rajlakshmi\stutter-detection-app_enhanced-final(2)\SD A E F"

echo [1/3] Starting Docker Compose...
docker-compose up -d

echo.
echo [2/3] Waiting for services to start...
timeout /t 5 /nobreak > nul

echo.
echo [3/3] Opening browser...
start http://localhost

echo.
echo ============================================
echo   StutterSense is now running!
echo ============================================
echo.
echo   Frontend:  http://localhost
echo   Backend:   http://localhost:10000
echo   Health:    http://localhost:10000/health
echo.
echo   To stop: docker-compose down
echo ============================================
echo.
pause

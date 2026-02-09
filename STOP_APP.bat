@echo off
title StutterSense - Stop
echo.
echo ============================================
echo   Stopping StutterSense...
echo ============================================
echo.

cd /d "d:\SD\Rajlakshmi\stutter-detection-app_enhanced-final(2)\SD A E F"

docker-compose down

echo.
echo ============================================
echo   StutterSense stopped successfully!
echo ============================================
echo.
pause

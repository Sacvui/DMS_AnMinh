@echo off
chcp 65001 >nul
echo ========================================================
echo   🛑 DỪNG MÔI TRƯỜNG PREPRODUCTION
echo ========================================================
echo.

docker-compose -f "%~dp0..\docker-compose.preprod.yml" down

echo.
echo ========================================================
echo   ✅ PREPRODUCTION ĐÃ DỪNG
echo ========================================================
echo.
echo Production vẫn đang chạy bình thường.
echo Để khởi động lại Preprod: scripts\START_PREPROD.bat
echo.
pause

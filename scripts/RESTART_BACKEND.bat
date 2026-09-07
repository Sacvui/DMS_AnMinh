@echo off
chcp 65001 >nul
echo ========================================================
echo   🔄 RESTART BACKEND
echo ========================================================
echo.

echo Đang restart backend container...
docker-compose -f "%~dp0..\docker-compose.yml" restart backend

echo.
echo Đang đợi backend khởi động...
timeout /t 10 /nobreak >nul

echo.
echo Trạng thái sau restart:
docker inspect dms_backend --format "  dms_backend: {{.State.Health.Status}}" 2>nul

echo.
echo ========================================================
echo   ✅ HOÀN THÀNH!
echo ========================================================
echo.
echo 💡 Backend đã được restart. Nếu có thay đổi code,
echo    cần rebuild: scripts\PUBLISH_PRODUCTION.bat
echo.
pause

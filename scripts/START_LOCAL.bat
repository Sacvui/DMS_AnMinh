@echo off
chcp 65001 >nul
echo ========================================================
echo   🖥️  KHỞI ĐỘNG HỆ THỐNG TRÊN LOCAL
echo ========================================================
echo.

echo 📋 Kiểm tra Docker...
docker --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker chưa được cài đặt hoặc chưa chạy!
    echo    Vui lòng khởi động Docker Desktop.
    pause
    exit /b 1
)
echo ✅ Docker: OK

echo.
echo ========================================================
echo   🚀 KHỞI ĐỘNG SERVICES
echo ========================================================
echo.

docker-compose -f "%~dp0..\docker-compose.yml" up -d

echo.
echo ⏳ Đang đợi services khởi động...
timeout /t 15 /nobreak >nul

echo.
echo ========================================================
echo   📊 TRẠNG THÁI CONTAINERS
echo ========================================================
echo.

docker-compose -f "%~dp0..\docker-compose.yml" ps

echo.
echo ========================================================
echo   ✅ HỆ THỐNG ĐÃ KHỞI ĐỘNG!
echo ========================================================
echo.
echo 🌐 Truy cập hệ thống tại:
echo.
echo   💼 DMS Frontend:    http://localhost:3099
echo   🔧 Backend API:     http://localhost:5001/api
echo   📊 Web App:         http://localhost:3001
echo   🏠 Landing Page:    http://localhost:3000
echo   🗄️  Database:        localhost:5433
echo.
echo 👤 Đăng nhập bằng employeeCode:
echo   Admin:  ADMIN
echo   TDV:    TDV001 → TDV030
echo.
echo   ⚠️  Nếu quên password, chạy:
echo   docker exec dms_backend node create_admin.js
echo.
echo 📝 Lệnh hữu ích:
echo   Xem logs:        docker-compose logs -f [backend/frontend]
echo   Restart 1 srv:   docker-compose restart backend
echo   Stop:            scripts\STOP_LOCAL.bat
echo   Rebuild:         scripts\PUBLISH_PRODUCTION.bat
echo.
echo ========================================================
pause

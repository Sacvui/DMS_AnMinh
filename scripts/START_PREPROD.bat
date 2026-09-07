@echo off
chcp 65001 >nul
echo ========================================================
echo   🧪 KHỞI ĐỘNG MÔI TRƯỜNG PREPRODUCTION
echo ========================================================
echo.

echo 📋 Kiểm tra Docker...
docker --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker chưa chạy! Vui lòng khởi động Docker Desktop.
    pause
    exit /b 1
)

REM Check file tồn tại
if not exist "%~dp0..\docker-compose.preprod.yml" (
    echo ❌ Không tìm thấy docker-compose.preprod.yml!
    pause
    exit /b 1
)

echo.
echo 1. Dừng Preprod cũ (nếu có)...
docker-compose -f "%~dp0..\docker-compose.preprod.yml" down

echo.
echo 2. Build và khởi động Preprod...
docker-compose -f "%~dp0..\docker-compose.preprod.yml" up -d --build

echo.
echo ⏳ Đang đợi services khởi động...
timeout /t 15 /nobreak >nul

echo.
docker-compose -f "%~dp0..\docker-compose.preprod.yml" ps

echo.
echo ========================================================
echo   ✅ PREPRODUCTION ĐÃ KHỞI ĐỘNG
echo ========================================================
echo.
echo   - DMS Frontend: http://localhost:3599
echo   - Backend API:  http://localhost:5555/api
echo   - Database:     localhost:5455
echo.
echo ⚠️  Preprod chạy độc lập, không ảnh hưởng Production.
echo    Để dừng: scripts\STOP_PREPROD.bat
echo.
pause

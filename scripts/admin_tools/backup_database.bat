@echo off
chcp 65001 >nul
REM ============================================================
REM Database Backup Script - DMS System (Windows)
REM Chạy thủ công hoặc tự động qua Task Scheduler hàng ngày
REM ============================================================

SET BACKUP_DIR=D:\AM_DMS\backups
SET YEAR=%date:~10,4%
SET MONTH=%date:~4,2%
SET DAY=%date:~7,2%
SET HOUR=%time:~0,2%
SET MIN=%time:~3,2%
SET SEC=%time:~6,2%
SET HOUR=%HOUR: =0%
SET TIMESTAMP=%YEAR%%MONTH%%DAY%_%HOUR%%MIN%%SEC%
SET BACKUP_FILE=%BACKUP_DIR%\dms_backup_%TIMESTAMP%.sql

REM Tạo thư mục backup nếu chưa có
if not exist "%BACKUP_DIR%" mkdir "%BACKUP_DIR%"

echo === DMS Database Backup ===
echo Started: %date% %time%
echo Output:  %BACKUP_FILE%
echo.

REM Kiểm tra container đang chạy
docker inspect dms_postgres --format "{{.State.Status}}" >nul 2>&1
if errorlevel 1 (
    echo ❌ Container dms_postgres không chạy!
    exit /b 1
)

REM Thực hiện backup
docker exec dms_postgres pg_dump -U postgres anminh_db > "%BACKUP_FILE%"

if %ERRORLEVEL% EQU 0 (
    for %%A in ("%BACKUP_FILE%") do (
        echo ✅ Backup thành công!
        echo    File: %BACKUP_FILE%
        echo    Size: %%~zA bytes
    )

    REM Xóa backup cũ hơn 7 ngày
    echo.
    echo 🗑️  Xóa backup cũ (quá 7 ngày)...
    forfiles /P "%BACKUP_DIR%" /M dms_backup_*.sql /D -7 /C "cmd /c del @path && echo [DELETED] @file" 2>nul
    echo ✅ Cleanup xong.
) else (
    echo ❌ Backup THẤT BẠI!
    exit /b 1
)

echo.
echo Finished: %date% %time%
echo ================================

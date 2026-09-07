@echo off
chcp 65001 >nul
echo ========================================================
echo   🌱 SEED DỮ LIỆU MẪU VÀO PRODUCTION DATABASE
echo ========================================================
echo.

REM Check container dms_postgres đang chạy
docker inspect dms_postgres --format "{{.State.Status}}" >nul 2>&1
if errorlevel 1 (
    echo ❌ Container dms_postgres chưa chạy!
    echo    Vui lòng chạy: scripts\START_LOCAL.bat trước
    pause
    exit /b 1
)
echo ✅ Database: OK

echo.
echo [1/5] Tạo Regions...
docker exec dms_postgres psql -U postgres -d anminh_db -c "INSERT INTO \"Region\" (id, code, name, \"createdAt\", \"updatedAt\") VALUES (gen_random_uuid(), 'HCM', 'Ho Chi Minh', NOW(), NOW()) ON CONFLICT (code) DO NOTHING;"
docker exec dms_postgres psql -U postgres -d anminh_db -c "INSERT INTO \"Region\" (id, code, name, \"createdAt\", \"updatedAt\") VALUES (gen_random_uuid(), 'HN', 'Ha Noi', NOW(), NOW()) ON CONFLICT (code) DO NOTHING;"
docker exec dms_postgres psql -U postgres -d anminh_db -c "INSERT INTO \"Region\" (id, code, name, \"createdAt\", \"updatedAt\") VALUES (gen_random_uuid(), 'DN', 'Da Nang', NOW(), NOW()) ON CONFLICT (code) DO NOTHING;"
echo ✅ Regions: OK

echo.
echo [2/5] Tạo Customer Segments...
docker exec dms_postgres psql -U postgres -d anminh_db -c "INSERT INTO \"CustomerSegment\" (id, code, name, \"minOrderAmount\", \"createdAt\", \"updatedAt\") VALUES (gen_random_uuid(), 'VIP', 'VIP', 50000000, NOW(), NOW()) ON CONFLICT (code) DO NOTHING;"
docker exec dms_postgres psql -U postgres -d anminh_db -c "INSERT INTO \"CustomerSegment\" (id, code, name, \"minOrderAmount\", \"createdAt\", \"updatedAt\") VALUES (gen_random_uuid(), 'GOLD', 'Gold', 20000000, NOW(), NOW()) ON CONFLICT (code) DO NOTHING;"
docker exec dms_postgres psql -U postgres -d anminh_db -c "INSERT INTO \"CustomerSegment\" (id, code, name, \"minOrderAmount\", \"createdAt\", \"updatedAt\") VALUES (gen_random_uuid(), 'SILVER', 'Silver', 5000000, NOW(), NOW()) ON CONFLICT (code) DO NOTHING;"
echo ✅ Segments: OK

echo.
echo [3/5] Tạo Products mẫu...
docker exec dms_postgres psql -U postgres -d anminh_db -c "INSERT INTO \"Product\" (id, code, name, unit, price, \"createdAt\", \"updatedAt\") VALUES (gen_random_uuid(), 'SP001', 'Amoxicillin 500mg', 'Vien', 2000, NOW(), NOW()) ON CONFLICT (code) DO NOTHING;"
docker exec dms_postgres psql -U postgres -d anminh_db -c "INSERT INTO \"Product\" (id, code, name, unit, price, \"createdAt\", \"updatedAt\") VALUES (gen_random_uuid(), 'SP002', 'Paracetamol 500mg', 'Vien', 500, NOW(), NOW()) ON CONFLICT (code) DO NOTHING;"
docker exec dms_postgres psql -U postgres -d anminh_db -c "INSERT INTO \"Product\" (id, code, name, unit, price, \"createdAt\", \"updatedAt\") VALUES (gen_random_uuid(), 'SP003', 'Vitamin C 1000mg', 'Vien', 1500, NOW(), NOW()) ON CONFLICT (code) DO NOTHING;"
echo ✅ Products: OK

echo.
echo [4/5] Seed Settings...
docker exec dms_backend node prisma/seed-settings.js 2>nul
echo ✅ Settings: OK

echo.
echo [5/5] Đếm dữ liệu hiện có...
docker exec dms_postgres psql -U postgres -d anminh_db -c "SELECT 'Users' as table_name, COUNT(*) as count FROM \"User\" UNION ALL SELECT 'Pharmacies', COUNT(*) FROM \"Pharmacy\" UNION ALL SELECT 'Products', COUNT(*) FROM \"Product\" UNION ALL SELECT 'Regions', COUNT(*) FROM \"Region\" ORDER BY table_name;"

echo.
echo ========================================================
echo   ✅ SEED HOÀN TẤT!
echo ========================================================
echo.
echo Dữ liệu đã tạo:
echo   - Regions: HCM, HN, DN
echo   - Customer Segments: VIP, GOLD, SILVER
echo   - Products: SP001, SP002, SP003
echo   - Settings: Default
echo.
pause

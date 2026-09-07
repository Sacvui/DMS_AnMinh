@echo off
chcp 65001 >nul
echo ============================================================
echo    DMS PROJECT CLEANUP - Xóa file tạm & debug
echo ============================================================
echo.

set COUNT=0

REM ── Backend: file test/debug tạm thời ──────────────────────
set BASE=d:\AM_DMS\DMS\backend

for %%F in (
    assign_tdv020.js
    check_admin_role.js
    check_customers.js
    check_tdv020.js
    check_visits.js
    fix_admin.js
    fix_unassigned.js
    test_warehouse.js
    test_warehouse_api.js
    pharmacy_fix.js
    restore_admin.js
    verify_critical_issues.js
    test-db-connection.js
    test-promotions.js
    test-route-tables.js
    test-routes-db.js
    create-drivers.js
    create_delivery_user.js
    seed_november_data.js
    rebuild_schema.cjs
    update_schema.cjs
    check_route_data.cjs
) do (
    if exist "%BASE%\%%F" (
        del "%BASE%\%%F"
        echo [DELETED] DMS\backend\%%F
        set /a COUNT+=1
    )
)

REM ── Root: file .txt và debug tạm ───────────────────────────
set ROOT=d:\AM_DMS

for %%F in (
    force_logout.js
    warehouse_test.txt
    visit_plans_report.txt
    tdv020_check.txt
    assign_result.txt
    critical_issues_report.txt
    DATABASE_CONNECTION_REPORT.md
    DATA_CHECK_REPORT.md
    DETAIL_VIEW_FIX_REPORT.md
) do (
    if exist "%ROOT%\%%F" (
        del "%ROOT%\%%F"
        echo [DELETED] %%F
        set /a COUNT+=1
    )
)

echo.
echo ============================================================
echo CLEANUP HOÀN TẤT! Đã xóa %COUNT% files.
echo ============================================================
echo.
echo FILES GIỮ LẠI (Production):
echo   ✓ DMS\backend\server.js
echo   ✓ DMS\backend\create_admin.js
echo   ✓ DMS\backend\prisma\schema.prisma
echo   ✓ docker-compose.yml
echo   ✓ DMS_DOCUMENTATION.md
echo.
pause

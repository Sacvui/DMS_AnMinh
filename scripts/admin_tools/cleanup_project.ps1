# ============================================================
# DMS Project Cleanup - PowerShell version
# Xóa file tạm, debug, test scripts không cần thiết
# ============================================================

Write-Host "╔════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║         DMS PROJECT CLEANUP UTILITY                       ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

$deletedCount = 0
$totalSize = 0
$BASE = "D:\AM_DMS"

# Files tạm trong backend
$backendFiles = @(
    "assign_tdv020.js", "check_admin_role.js", "check_customers.js",
    "check_tdv020.js", "check_visits.js", "fix_admin.js", "fix_unassigned.js",
    "test_warehouse.js", "test_warehouse_api.js", "pharmacy_fix.js",
    "restore_admin.js", "verify_critical_issues.js", "test-db-connection.js",
    "test-promotions.js", "test-route-tables.js", "test-routes-db.js",
    "create-drivers.js", "create_delivery_user.js", "seed_november_data.js",
    "rebuild_schema.cjs", "update_schema.cjs", "check_route_data.cjs"
)

# Files tạm ở root
$rootFiles = @(
    "force_logout.js", "warehouse_test.txt", "visit_plans_report.txt",
    "tdv020_check.txt", "assign_result.txt", "critical_issues_report.txt",
    "DATABASE_CONNECTION_REPORT.md", "DATA_CHECK_REPORT.md", "DETAIL_VIEW_FIX_REPORT.md"
)

Write-Host "🗑️  Scanning..." -ForegroundColor Yellow
Write-Host ""

foreach ($f in $backendFiles) {
    $path = "$BASE\DMS\backend\$f"
    if (Test-Path $path) {
        $size = (Get-Item $path).Length
        $totalSize += $size
        Remove-Item $path -Force
        Write-Host "  [DELETED] DMS\backend\$f ($([math]::Round($size/1KB, 1)) KB)" -ForegroundColor Gray
        $deletedCount++
    }
}

foreach ($f in $rootFiles) {
    $path = "$BASE\$f"
    if (Test-Path $path) {
        $size = (Get-Item $path).Length
        $totalSize += $size
        Remove-Item $path -Force
        Write-Host "  [DELETED] $f ($([math]::Round($size/1KB, 1)) KB)" -ForegroundColor Gray
        $deletedCount++
    }
}

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════" -ForegroundColor Cyan
if ($deletedCount -gt 0) {
    Write-Host "✅ CLEANUP HOÀN TẤT!" -ForegroundColor Green
    Write-Host "   Đã xóa: $deletedCount files" -ForegroundColor White
    Write-Host "   Dung lượng giải phóng: $([math]::Round($totalSize/1KB, 1)) KB" -ForegroundColor White
} else {
    Write-Host "✅ Không có file tạm nào cần xóa." -ForegroundColor Green
}
Write-Host "═══════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "FILES GIỮ LẠI (Production):" -ForegroundColor Green
@("DMS\backend\server.js", "DMS\backend\create_admin.js",
  "DMS\backend\prisma\schema.prisma", "docker-compose.yml",
  "DMS_DOCUMENTATION.md") | ForEach-Object {
    Write-Host "  ✓ $_" -ForegroundColor Gray
}
Write-Host ""

#!/bin/bash
# ============================================================
# Database Backup Script - DMS System (Linux/WSL)
# Chạy thủ công hoặc cron job hàng ngày:
#   0 2 * * * /D/AM_DMS/scripts/admin_tools/backup_database.sh
# ============================================================

BACKUP_DIR="/d/AM_DMS/backups"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/dms_backup_$DATE.sql"
RETENTION_DAYS=7

mkdir -p "$BACKUP_DIR"

echo "=== DMS Database Backup ==="
echo "Started: $(date)"
echo "Output:  $BACKUP_FILE"
echo ""

# Kiểm tra container
if ! docker inspect dms_postgres --format "{{.State.Status}}" >/dev/null 2>&1; then
    echo "❌ Container dms_postgres không chạy!"
    exit 1
fi

# Thực hiện backup
docker exec dms_postgres pg_dump -U postgres anminh_db > "$BACKUP_FILE"

if [ $? -eq 0 ]; then
    # Nén file
    gzip "$BACKUP_FILE"
    SIZE=$(du -h "${BACKUP_FILE}.gz" | cut -f1)
    echo "✅ Backup thành công: ${BACKUP_FILE}.gz ($SIZE)"

    # Xóa backup cũ
    echo "🗑️  Xóa backup cũ hơn $RETENTION_DAYS ngày..."
    find "$BACKUP_DIR" -name "dms_backup_*.sql.gz" -mtime +$RETENTION_DAYS -delete
    echo "✅ Cleanup xong."
else
    echo "❌ Backup THẤT BẠI!"
    exit 1
fi

echo ""
echo "Finished: $(date)"

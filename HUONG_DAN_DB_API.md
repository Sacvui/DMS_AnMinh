# 🗄️ HƯỚNG DẪN DATABASE & API — DMS AN MINH

**Cập nhật:** 09/2026  
**Database:** PostgreSQL 15 — `anminh_db`  
**API Base URL:** `http://localhost:3099/api` (local) | `https://dms.ammedtech.com/api` (production)

---

## 📋 MỤC LỤC

1. [Database — Tổng quan](#1-database--tổng-quan)
2. [Kết nối Database](#2-kết-nối-database)
3. [Các bảng chính & cấu trúc](#3-các-bảng-chính--cấu-trúc)
4. [Backup & Restore Database](#4-backup--restore-database)
5. [Quản lý Database hàng ngày](#5-quản-lý-database-hàng-ngày)
6. [API — Tổng quan & Xác thực](#6-api--tổng-quan--xác-thực)
7. [API — Hướng dẫn từng nhóm](#7-api--hướng-dẫn-từng-nhóm)
8. [Test API bằng PowerShell](#8-test-api-bằng-powershell)
9. [Test API bằng Postman](#9-test-api-bằng-postman)
10. [Xử lý lỗi API thường gặp](#10-xử-lý-lỗi-api-thường-gặp)

---

## 1. DATABASE — TỔNG QUAN

### Thông tin kết nối

| Thông số | Giá trị |
|---|---|
| **Engine** | PostgreSQL 15 Alpine |
| **Container** | `dms_postgres` |
| **Database name** | `anminh_db` |
| **Username** | `postgres` |
| **Password** | `postgres` (dev) |
| **Port** | `5433` (host) → `5432` (container) |
| **Connection string** | `postgresql://postgres:postgres@localhost:5433/anminh_db` |

### Thống kê hiện tại
| Bảng | Số records |
|---|---|
| User | 37 |
| Pharmacy (KH) | 400 |
| Product | 226 |
| Order | ~50+ |
| VisitPlan | ~100+ |
| InventoryItem | ~50+ |
| Promotion | ~10+ |

### Danh sách 63 bảng trong database
```
ApprovalAction, ApprovalRequest, Area, AssignmentHistory, AssignmentRule,
BusinessUnit, Category, Channel, Country, CustomerAssignment, CustomerSegment,
DailyRoute, Employee, ExcelTemplate, GeoRegion, GeoTerritory,
Incentive, InventoryItem, InventoryTransaction,
KpiResult, KpiTarget,
LoyaltyPoint, LoyaltyRedemption, LoyaltyReward, LoyaltyTransaction,
Message, Order, OrderItem, OrgChartConfig, OrgPosition,
Payment, PermissionConfig, Pharmacy, PharmacyProductPrice, PharmacyRepPharmacy,
Product, ProductBatch, ProductBundleItem, ProductGroup, ProductPrice,
Promotion, PromotionApplication, PromotionItem,
Region, ReportTemplate, ReportingChangeRequest, ReportingLineConfig, RevenueStat,
Role, RolePermission, RoleUser, Route, RouteStop, RouteTemplate,
SubChannel, SystemSetting, Territory, TerritoryKPI, TradeActivity,
User, Visit, VisitPlan, Warehouse
```

---

## 2. KẾT NỐI DATABASE

### Cách 1 — Prisma Studio (GUI — Khuyến nghị)

```powershell
# Mở Prisma Studio — giao diện web quản lý DB
docker exec -it dms_backend npx prisma studio
```
Sau đó mở browser: **http://localhost:5555**

✅ Xem, thêm, sửa, xóa record trực quan  
✅ Không cần biết SQL

---

### Cách 2 — psql trong container

```powershell
# Vào psql shell
docker exec -it dms_postgres psql -U postgres -d anminh_db

# Các lệnh psql thường dùng:
\dt              -- Liệt kê tất cả bảng
\d "User"        -- Xem cấu trúc bảng User
\q               -- Thoát
```

**Ví dụ query:**
```sql
-- Xem danh sách users
SELECT "employeeCode", name, role, "isActive" FROM "User" ORDER BY role;

-- Xem đơn hàng gần nhất
SELECT "orderNumber", status, "totalAmount", "createdAt" 
FROM "Order" ORDER BY "createdAt" DESC LIMIT 10;

-- Xem tồn kho sản phẩm
SELECT p.name, i."currentQty", i."isLowStock"
FROM "InventoryItem" i JOIN "Product" p ON i."productId" = p.id
ORDER BY i."currentQty" ASC;
```

---

### Cách 3 — Kết nối từ tool ngoài (DBeaver, TablePlus, pgAdmin)

**Connection settings:**
```
Host:     localhost
Port:     5433
Database: anminh_db
Username: postgres
Password: postgres
```

> 💡 **DBeaver** (miễn phí): https://dbeaver.io/download/

---

### Cách 4 — Kết nối trực tiếp từ PowerShell

```powershell
# Chạy SQL query nhanh
docker exec dms_postgres psql -U postgres -d anminh_db -c 'SELECT count(*) FROM "User";'

# Xuất kết quả ra CSV
docker exec dms_postgres psql -U postgres -d anminh_db -c '\COPY "User" TO STDOUT CSV HEADER' > D:\AM_DMS\backups\users_export.csv
```

---

## 3. CÁC BẢNG CHÍNH & CẤU TRÚC

### Bảng User (Tài khoản)
```sql
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'User' AND table_schema = 'public';
```

| Field | Type | Mô tả |
|---|---|---|
| id | uuid | Primary key |
| employeeCode | varchar | Mã nhân viên (dùng đăng nhập) |
| username | varchar | Username (optional) |
| password | varchar | Bcrypt hash |
| name | varchar | Tên hiển thị |
| role | varchar | ADMIN / MANAGER / SS / TDV / DRIVER |
| managerId | uuid | FK → User.id (quản lý trực tiếp) |
| regionId | uuid | FK → Region.id |
| isActive | boolean | Đang hoạt động |
| routeCode | varchar | Mã tuyến đường |

---

### Bảng Pharmacy (Khách hàng)
| Field | Mô tả |
|---|---|
| id, code, name | Định danh |
| address, province, district, ward | Địa chỉ đầy đủ |
| latitude, longitude | Tọa độ GPS |
| phone, email | Liên hệ |
| type | PHARMACY / CLINIC / HOSPITAL |
| channel | ETC / OTC |
| segment | A / B / C / D |
| status | ACTIVE / INACTIVE |
| creditLimit | Hạn mức tín dụng |
| lastOrderDate | Ngày đặt hàng cuối |
| lastVisitDate | Ngày viếng thăm cuối |

---

### Bảng Order (Đơn hàng)
| Field | Mô tả |
|---|---|
| orderNumber | Số đơn (auto-generate) |
| userId | FK → User (TDV tạo đơn) |
| pharmacyId | FK → Pharmacy (KH) |
| status | PENDING / CONFIRMED / DELIVERED / CANCELLED |
| totalAmount | Tổng tiền |
| paymentStatus | UNPAID / PAID |
| paymentMethod | CASH / TRANSFER / CREDIT |

---

### Bảng VisitPlan (Kế hoạch viếng thăm)
| Field | Mô tả |
|---|---|
| userId | FK → User (TDV) |
| pharmacyId | FK → Pharmacy |
| visitDate | Ngày dự kiến ghé |
| status | PLANNED / IN_PROGRESS / COMPLETED / MISSED |
| checkInTime | Thời gian check-in thực tế |
| checkOutTime | Thời gian check-out |
| checkInLat/Lng | Tọa độ GPS check-in |

---

## 4. BACKUP & RESTORE DATABASE

### Backup thủ công

```powershell
# Tạo thư mục backup
New-Item -ItemType Directory -Force -Path D:\AM_DMS\backups

# Backup toàn bộ database
$date = Get-Date -Format "yyyyMMdd_HHmmss"
docker exec dms_postgres pg_dump -U postgres anminh_db > "D:\AM_DMS\backups\dms_backup_$date.sql"

# Kiểm tra file backup
Get-Item "D:\AM_DMS\backups\dms_backup_$date.sql" | Select-Object Name, Length
```

### Backup tự động (chạy script)
```powershell
# Double-click hoặc chạy:
D:\AM_DMS\scripts\admin_tools\backup_database.bat
```

### Restore từ backup

```powershell
# ⚠️ CẢNH BÁO: Thao tác này xóa toàn bộ data hiện tại!
# Chỉ dùng khi cần thiết

# Bước 1: Dừng backend để tránh conflict
docker stop dms_backend

# Bước 2: Xóa và tạo lại database
docker exec dms_postgres psql -U postgres -c "DROP DATABASE IF EXISTS anminh_db;"
docker exec dms_postgres psql -U postgres -c "CREATE DATABASE anminh_db;"

# Bước 3: Restore từ file backup
$backupFile = "D:\AM_DMS\backups\dms_backup_20260907_120000.sql"  # Thay tên file
Get-Content $backupFile | docker exec -i dms_postgres psql -U postgres -d anminh_db

# Bước 4: Khởi động lại backend
docker start dms_backend

# Bước 5: Kiểm tra
docker exec dms_postgres psql -U postgres -d anminh_db -c 'SELECT count(*) FROM "User";'
```

### Migrate schema (khi có thay đổi schema.prisma)

```powershell
# Deploy migration lên production DB
docker exec dms_backend npx prisma migrate deploy

# Kiểm tra trạng thái migration
docker exec dms_backend npx prisma migrate status

# Generate Prisma client sau khi đổi schema
docker exec dms_backend npx prisma generate
```

---

## 5. QUẢN LÝ DATABASE HÀNG NGÀY

### Xem kích thước database

```powershell
docker exec dms_postgres psql -U postgres -d anminh_db -c "SELECT pg_size_pretty(pg_database_size('anminh_db')) as db_size;"
```

### Reset password user

```powershell
# Reset tất cả passwords về mặc định
docker exec dms_backend node reset_passwords.mjs
# ADMIN/MANAGER/SS → Admin@123
# TDV/DRIVER → 123456

# Hoặc reset riêng 1 user qua Prisma Studio
docker exec -it dms_backend npx prisma studio
```

### Xóa data cũ (dọn dẹp)

```powershell
# Xóa logs cũ hơn 30 ngày (chỉ chạy khi cần)
docker exec dms_postgres psql -U postgres -d anminh_db -c "DELETE FROM \"InventoryTransaction\" WHERE \"createdAt\" < NOW() - INTERVAL '90 days';"
```

### Kiểm tra sức khỏe DB

```powershell
# Kiểm tra connections đang active
docker exec dms_postgres psql -U postgres -c "SELECT count(*) as active_connections FROM pg_stat_activity WHERE datname='anminh_db';"

# Kiểm tra slow queries
docker exec dms_postgres psql -U postgres -d anminh_db -c "SELECT query, calls, mean_exec_time FROM pg_stat_statements ORDER BY mean_exec_time DESC LIMIT 5;" 2>$null
```

---

## 6. API — TỔNG QUAN & XÁC THỰC

### Base URL
```
Local:      http://localhost:3099/api
Production: https://dms.ammedtech.com/api
```

### Xác thực — Lấy Token

**Bước 1:** Gọi API login:
```
POST /api/auth/login
Content-Type: application/json

{
  "employeeCode": "ADMIN",
  "password": "Admin@123"
}
```

**Bước 2:** Lưu token từ response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "d62edb5d-951f-491f-8f01-2dd7194ee596",
    "name": "Administrator",
    "role": "ADMIN"
  }
}
```

**Bước 3:** Gửi token trong header cho tất cả requests:
```
x-auth-token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Response Format chuẩn

**Thành công:**
```json
{
  "data": [...],
  "total": 100,
  "page": 1,
  "limit": 20
}
```

**Lỗi:**
```json
{
  "message": "Mô tả lỗi bằng tiếng Việt",
  "errors": [
    { "field": "employeeCode", "msg": "Mã NV là bắt buộc" }
  ]
}
```

### HTTP Status Codes

| Code | Ý nghĩa |
|---|---|
| 200 | Thành công |
| 201 | Tạo mới thành công |
| 400 | Dữ liệu không hợp lệ |
| 401 | Chưa đăng nhập / Token hết hạn |
| 403 | Không có quyền |
| 404 | Không tìm thấy |
| 429 | Quá nhiều requests (rate limit) |
| 500 | Lỗi server |

---

## 7. API — HƯỚNG DẪN TỪNG NHÓM

### 🔐 AUTH
```
POST /api/auth/login          Đăng nhập
```

**Login:**
```json
// Request
POST /api/auth/login
{ "employeeCode": "TDV001", "password": "123456" }

// Response 200
{ "token": "eyJ...", "user": { "id": "...", "name": "...", "role": "TDV" } }

// Response 400 (sai password)
{ "message": "Tên đăng nhập hoặc mật khẩu không đúng" }
```

---

### 👥 USERS
```
GET    /api/users                    Danh sách users (theo phân quyền)
GET    /api/users/profile            Profile user đang đăng nhập
PUT    /api/users/profile            Cập nhật profile
GET    /api/users/admin/users        Tất cả users [ADMIN]
POST   /api/users/admin/users        Tạo user mới [ADMIN]
PUT    /api/users/admin/users/:id    Cập nhật user [ADMIN]
DELETE /api/users/admin/users/:id    Xóa user [ADMIN]
```

**Tạo user mới [ADMIN]:**
```json
POST /api/users/admin/users
{
  "employeeCode": "TDV031",
  "name": "Nguyễn Văn A",
  "password": "123456",
  "role": "TDV",
  "email": "tdv031@ammedtech.com",
  "phone": "0901234567",
  "managerId": "uuid-cua-manager"
}
```

---

### 🏥 PHARMACIES (Khách hàng)
```
GET    /api/pharmacies               Danh sách KH (scoped)
GET    /api/pharmacies/summary       Tổng số KH
GET    /api/pharmacies/:id           Chi tiết KH
POST   /api/pharmacies               Tạo KH mới
PUT    /api/pharmacies/:id           Cập nhật KH
DELETE /api/pharmacies/:id           Xóa KH [ADMIN]
```

**Tạo khách hàng:**
```json
POST /api/pharmacies
{
  "name": "Nhà thuốc ABC",
  "code": "NT-ABC-001",
  "phone": "02812345678",
  "address": "123 Nguyễn Huệ, Q1",
  "province": "Hồ Chí Minh",
  "district": "Quận 1",
  "ward": "Bến Nghé",
  "latitude": 10.7769,
  "longitude": 106.7009,
  "type": "PHARMACY",
  "channel": "OTC"
}
```

**Filter danh sách:**
```
GET /api/pharmacies?search=abc&territoryId=uuid&page=1&limit=20
```

---

### 📦 PRODUCTS (Sản phẩm)
```
GET    /api/products                 Danh sách SP
GET    /api/products/:id             Chi tiết SP
GET    /api/products/groups          Nhóm SP
GET    /api/products/categories      Danh mục
POST   /api/products/admin/products  Tạo SP [ADMIN]
PUT    /api/products/admin/products/:id   Cập nhật [ADMIN]
DELETE /api/products/admin/products/:id   Xóa [ADMIN]
```

**Tạo sản phẩm:**
```json
POST /api/products/admin/products
{
  "code": "SP-001",
  "name": "Amoxicillin 500mg",
  "unit": "Viên",
  "price": 2000,
  "costPrice": 1500,
  "groupId": "uuid-nhom-khang-sinh",
  "minStock": 100,
  "isPrescription": true,
  "manufacturer": "Pymepharco",
  "vat": 5
}
```

**Filter sản phẩm:**
```
GET /api/products?search=amox&groupId=uuid&page=1&limit=50
```

---

### 🛒 ORDERS (Đơn hàng)
```
GET    /api/orders                   Danh sách đơn
GET    /api/orders/summary           Tổng doanh số
GET    /api/orders/:id               Chi tiết đơn
POST   /api/orders                   Tạo đơn mới
PUT    /api/orders/:id               Cập nhật đơn (PENDING)
PUT    /api/orders/:id/status        Đổi trạng thái [ADMIN/MGR]
DELETE /api/orders/:id               Xóa đơn (PENDING)
```

**Tạo đơn hàng:**
```json
POST /api/orders
{
  "pharmacyId": "uuid-nha-thuoc",
  "items": [
    { "productId": "uuid-sp1", "quantity": 10, "price": 2000 },
    { "productId": "uuid-sp2", "quantity": 5,  "price": 500  }
  ],
  "notes": "Giao buổi sáng"
}
```

**Cập nhật trạng thái:**
```json
PUT /api/orders/uuid-don-hang/status
{ "status": "CONFIRMED" }
// Khi CONFIRMED → tự động xuất kho
```

**Filter đơn hàng:**
```
GET /api/orders?status=PENDING&pharmacyId=uuid&page=1&limit=20
GET /api/orders?fromDate=2026-01-01&toDate=2026-12-31
```

---

### 📍 VISIT PLANS (Kế hoạch viếng thăm)
```
GET    /api/visit-plans              Danh sách kế hoạch
GET    /api/visit-plans/daily/:uid   Lịch hôm nay của TDV
POST   /api/visit-plans/generate     Sinh lịch tự động
POST   /api/visit-plans/check-in     Check-in GPS
POST   /api/visit-plans/check-out    Check-out
```

**Sinh lịch tự động:**
```json
POST /api/visit-plans/generate
{
  "userId": "uuid-tdv",
  "startDate": "2026-10-01",
  "endDate": "2026-10-31",
  "daysOfWeek": [1, 2, 3, 4, 5]
}
```

**Check-in:**
```json
POST /api/visit-plans/check-in
{
  "visitPlanId": "uuid-ke-hoach",
  "latitude": 10.7769,
  "longitude": 106.7009,
  "address": "123 Nguyễn Huệ"
}
```

**Check-out:**
```json
POST /api/visit-plans/check-out
{
  "visitPlanId": "uuid-ke-hoach",
  "notes": "KH hài lòng, đặt thêm SP mới",
  "images": ["url1.jpg", "url2.jpg"]
}
```

---

### 🏭 INVENTORY (Kho hàng)
```
GET    /api/inventory/warehouses     Danh sách kho
GET    /api/inventory/stock          Tồn kho tổng
GET    /api/inventory/batches        Lô hàng
GET    /api/inventory/transactions   Lịch sử giao dịch
GET    /api/inventory/dashboard      Dashboard kho
POST   /api/inventory/transactions   Tạo giao dịch nhập/xuất/chuyển
```

**Nhập kho:**
```json
POST /api/inventory/transactions
{
  "type": "IMPORT",
  "warehouseId": "uuid-kho",
  "productId": "uuid-sp",
  "quantity": 500,
  "unitPrice": 1500,
  "batchNumber": "BATCH-2026-001",
  "expiryDate": "2028-12-31",
  "reason": "Nhập từ nhà máy Pymepharco"
}
```

**Chuyển kho:**
```json
POST /api/inventory/transactions
{
  "type": "TRANSFER",
  "fromWarehouseId": "uuid-kho-a",
  "toWarehouseId": "uuid-kho-b",
  "productId": "uuid-sp",
  "quantity": 100
}
```

**Filter tồn kho:**
```
GET /api/inventory/stock?warehouseId=uuid&search=amox&lowStockOnly=true
GET /api/inventory/batches?expiringSoon=true&daysThreshold=90
```

---

### 📊 KPI
```
GET    /api/kpi/summary              KPI tổng hợp
GET    /api/kpi/targets              Danh sách targets
POST   /api/kpi/targets              Tạo target [ADMIN]
GET    /api/kpi/results              Kết quả thực tế
POST   /api/kpi/calculate/:id        Tính KPI [ADMIN]
GET    /api/kpi/incentives           Thưởng
POST   /api/kpi/incentives           Tạo thưởng
PUT    /api/kpi/incentives/:id/approve  Duyệt thưởng [ADMIN]
```

**Tạo KPI target:**
```json
POST /api/kpi/targets
{
  "userId": "uuid-tdv",
  "period": "2026-10",
  "periodType": "MONTH",
  "targetSales": 50000000,
  "targetOrders": 50,
  "targetVisits": 100,
  "targetNewCustomers": 5
}
```

**Xem KPI summary:**
```
GET /api/kpi/summary?period=2026-10&userId=uuid-tdv
```

---

### 🎁 PROMOTIONS (Khuyến mãi)
```
GET    /api/promotions               Danh sách KM
GET    /api/promotions/:id           Chi tiết KM
POST   /api/promotions               Tạo KM [ADMIN]
PUT    /api/promotions/:id           Cập nhật [ADMIN]
DELETE /api/promotions/:id           Xóa [ADMIN]
```

**Tạo chương trình khuyến mãi:**
```json
POST /api/promotions
{
  "code": "KM-Q4-2026",
  "name": "Khuyến mãi Quý 4",
  "type": "ORDER",
  "discountType": "PERCENTAGE",
  "discountValue": 10,
  "minOrderAmount": 5000000,
  "startDate": "2026-10-01",
  "endDate": "2026-12-31"
}
```

---

### 💬 MESSAGES (Tin nhắn)
```
GET    /api/messages/contacts        Danh sách liên lạc
GET    /api/messages/:userId         Tin nhắn với 1 user
POST   /api/messages                 Gửi tin nhắn
PUT    /api/messages/:id/read        Đánh dấu đã đọc
```

---

### 📈 REPORTS & ANALYTICS
```
GET    /api/reports/sales            Báo cáo doanh số
GET    /api/reports/visits           Báo cáo viếng thăm
GET    /api/reports/inventory        Báo cáo kho
GET    /api/reports/dashboard        Dashboard tổng quan
GET    /api/analytics/dashboard      Analytics charts
GET    /api/revenue                  Doanh thu theo vùng
```

**Filter báo cáo:**
```
GET /api/reports/sales?fromDate=2026-01-01&toDate=2026-12-31&userId=uuid&territoryId=uuid
GET /api/reports/visits?month=2026-10&userId=uuid
```

---

### 🏗️ ORG STRUCTURE
```
GET/POST/PUT/DELETE  /api/regions            Vùng
GET/POST/PUT/DELETE  /api/business-units     Business Unit
GET/POST/PUT/DELETE  /api/territories        Khu vực
GET/POST/PUT/DELETE  /api/customer-segments  Phân khúc KH
GET/POST/PUT/DELETE  /api/customer-assignments  Phân công KH
GET                  /api/org-structure      Sơ đồ tổ chức
```

---

## 8. TEST API BẰNG POWERSHELL

### Lấy token trước
```powershell
# Đăng nhập và lưu token
$response = Invoke-WebRequest -Uri "http://localhost:3099/api/auth/login" `
    -Method POST `
    -ContentType "application/json" `
    -Body '{"employeeCode":"ADMIN","password":"Admin@123"}' `
    -UseBasicParsing | ConvertFrom-Json

$TOKEN = $response.token
Write-Host "Token: $TOKEN"
```

### GET request
```powershell
# Lấy danh sách users
Invoke-WebRequest -Uri "http://localhost:3099/api/users/admin/users" `
    -Headers @{"x-auth-token" = $TOKEN} `
    -UseBasicParsing | ConvertFrom-Json | Select-Object -ExpandProperty data

# Lấy danh sách sản phẩm
Invoke-WebRequest -Uri "http://localhost:3099/api/products?limit=10" `
    -Headers @{"x-auth-token" = $TOKEN} `
    -UseBasicParsing | ConvertFrom-Json
```

### POST request
```powershell
# Tạo khách hàng mới
$body = @{
    name = "Nhà thuốc Test"
    code = "NT-TEST-001"
    phone = "0901234567"
    address = "123 Lê Lợi"
    province = "Hồ Chí Minh"
    type = "PHARMACY"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:3099/api/pharmacies" `
    -Method POST `
    -ContentType "application/json" `
    -Headers @{"x-auth-token" = $TOKEN} `
    -Body $body `
    -UseBasicParsing | ConvertFrom-Json
```

### PUT request
```powershell
# Cập nhật trạng thái đơn hàng
$orderId = "uuid-don-hang"
$body = '{"status": "CONFIRMED"}' 

Invoke-WebRequest -Uri "http://localhost:3099/api/orders/$orderId/status" `
    -Method PUT `
    -ContentType "application/json" `
    -Headers @{"x-auth-token" = $TOKEN} `
    -Body $body `
    -UseBasicParsing | ConvertFrom-Json
```

### DELETE request
```powershell
# Xóa đơn hàng (PENDING only)
$orderId = "uuid-don-hang"
Invoke-WebRequest -Uri "http://localhost:3099/api/orders/$orderId" `
    -Method DELETE `
    -Headers @{"x-auth-token" = $TOKEN} `
    -UseBasicParsing | ConvertFrom-Json
```

---

## 9. TEST API BẰNG POSTMAN

### Setup Postman

**Bước 1:** Download Postman: https://www.postman.com/downloads/

**Bước 2:** Tạo Environment mới:
```
Variable: BASE_URL   → Value: http://localhost:3099/api
Variable: TOKEN      → Value: (để trống, sẽ tự điền)
```

**Bước 3:** Tạo request Login với script tự lưu token:

```
POST {{BASE_URL}}/auth/login
Body (JSON):
{
  "employeeCode": "ADMIN",
  "password": "Admin@123"
}

Tests tab (tự động lưu token):
pm.test("Login OK", () => {
    const res = pm.response.json();
    pm.environment.set("TOKEN", res.token);
    console.log("Token saved:", res.token.substring(0, 20) + "...");
});
```

**Bước 4:** Các request khác dùng header:
```
Key:   x-auth-token
Value: {{TOKEN}}
```

### Import Collection (nhanh hơn)

Tạo file `DMS_API.postman_collection.json`:
```json
{
  "info": { "name": "DMS An Minh API", "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json" },
  "item": [
    {
      "name": "Auth - Login",
      "request": {
        "method": "POST",
        "url": "{{BASE_URL}}/auth/login",
        "header": [{"key": "Content-Type", "value": "application/json"}],
        "body": {"mode": "raw", "raw": "{\"employeeCode\":\"ADMIN\",\"password\":\"Admin@123\"}"}
      }
    },
    {
      "name": "Users - Get All",
      "request": {
        "method": "GET",
        "url": "{{BASE_URL}}/users/admin/users",
        "header": [{"key": "x-auth-token", "value": "{{TOKEN}}"}]
      }
    },
    {
      "name": "Pharmacies - Get List",
      "request": {
        "method": "GET",
        "url": "{{BASE_URL}}/pharmacies?limit=20",
        "header": [{"key": "x-auth-token", "value": "{{TOKEN}}"}]
      }
    },
    {
      "name": "Orders - Get List",
      "request": {
        "method": "GET",
        "url": "{{BASE_URL}}/orders?limit=20",
        "header": [{"key": "x-auth-token", "value": "{{TOKEN}}"}]
      }
    }
  ]
}
```

---

## 10. XỬ LÝ LỖI API THƯỜNG GẶP

### ❌ 401 — Unauthorized
```json
{ "message": "Không có token, truy cập bị từ chối" }
```
**Fix:** Đăng nhập lại để lấy token mới. Token hết hạn sau 7 ngày.

---

### ❌ 401 — Token không hợp lệ
```json
{ "message": "Token không hợp lệ" }
```
**Fix:** Token bị sai hoặc đã hết hạn. Gọi lại `/api/auth/login`.

---

### ❌ 403 — Forbidden
```json
{ "message": "Chỉ admin mới có quyền truy cập" }
```
**Fix:** Đăng nhập bằng account có quyền cao hơn (ADMIN).

---

### ❌ 400 — Validation Error
```json
{
  "message": "Dữ liệu không hợp lệ",
  "errors": [
    { "msg": "Mã NV là bắt buộc", "path": "employeeCode" },
    { "msg": "Mã NV phải từ 2-20 ký tự", "path": "employeeCode" }
  ]
}
```
**Fix:** Kiểm tra lại body request, đảm bảo đủ fields bắt buộc.

---

### ❌ 429 — Too Many Requests
```json
{ "message": "Quá nhiều requests từ IP này, vui lòng thử lại sau 15 phút" }
```
**Fix:** Đợi 15 phút. Giới hạn: 200 requests/15 phút/IP.

---

### ❌ 500 — Server Error
```json
{ "message": "Lỗi server" }
```
**Fix:** Xem logs backend:
```powershell
docker logs dms_backend --tail 30
```

---

### ❌ API trả về HTML thay vì JSON
**Nguyên nhân:** Nginx đang trả về trang 404 thay vì proxy tới backend.

**Fix:**
```powershell
# Kiểm tra backend có healthy không
docker inspect dms_backend --format "{{.State.Health.Status}}"

# Nếu unhealthy, restart
docker restart dms_backend
```

---

## 📌 QUICK REFERENCE — API CHEAT SHEET

```
# ── LẤY TOKEN ─────────────────────────────────────────────
POST /api/auth/login
  body: { "employeeCode": "ADMIN", "password": "Admin@123" }

# ── USERS ─────────────────────────────────────────────────
GET    /api/users/admin/users
POST   /api/users/admin/users
PUT    /api/users/admin/users/:id
DELETE /api/users/admin/users/:id

# ── KHÁCH HÀNG ────────────────────────────────────────────
GET    /api/pharmacies?search=&page=1&limit=20
POST   /api/pharmacies
GET    /api/pharmacies/:id
PUT    /api/pharmacies/:id

# ── SẢN PHẨM ─────────────────────────────────────────────
GET    /api/products?search=&groupId=&limit=50
GET    /api/products/groups
POST   /api/products/admin/products

# ── ĐƠN HÀNG ─────────────────────────────────────────────
GET    /api/orders?status=PENDING&page=1
POST   /api/orders
PUT    /api/orders/:id/status   body: { "status": "CONFIRMED" }

# ── KHO HÀNG ─────────────────────────────────────────────
GET    /api/inventory/stock?lowStockOnly=true
POST   /api/inventory/transactions   body: { "type": "IMPORT", ... }

# ── VISIT PLANS ───────────────────────────────────────────
GET    /api/visit-plans/daily/:userId
POST   /api/visit-plans/check-in
POST   /api/visit-plans/check-out

# ── BÁO CÁO ──────────────────────────────────────────────
GET    /api/reports/sales?fromDate=2026-01-01&toDate=2026-12-31
GET    /api/kpi/summary?period=2026-10
```

---

*Tài liệu DB & API — DMS An Minh Medtech — 09/2026*

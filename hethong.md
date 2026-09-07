# 📊 BÁO CÁO PHÂN TÍCH HỆ THỐNG DMS AN MINH MEDTECH
**Phiên bản:** 1.0  
**Ngày tạo:** 07/09/2026  
**Phạm vi:** Toàn bộ hệ thống DMS — Backend, Frontend Web, Mobile App  

---

## 📋 MỤC LỤC

1. [Tổng quan hệ thống](#1-tổng-quan-hệ-thống)
2. [Kiến trúc kỹ thuật](#2-kiến-trúc-kỹ-thuật)
3. [Phân tích chức năng theo Role](#3-phân-tích-chức-năng-theo-role)
4. [Phân tích chi tiết từng Module](#4-phân-tích-chi-tiết-từng-module)
5. [Database Schema — Phân tích đầy đủ](#5-database-schema--phân-tích-đầy-đủ)
6. [API Backend — Toàn bộ Endpoints](#6-api-backend--toàn-bộ-endpoints)
7. [Security & Phân quyền](#7-security--phân-quyền)
8. [Điểm mạnh hiện tại](#8-điểm-mạnh-hiện-tại)
9. [Điểm yếu & Vấn đề tồn tại](#9-điểm-yếu--vấn-đề-tồn-tại)
10. [Lộ trình nâng cấp đề xuất](#10-lộ-trình-nâng-cấp-đề-xuất)

---

## 1. TỔNG QUAN HỆ THỐNG

### Mô tả
**An Minh DMS** (Delivery Management System) là hệ thống quản lý lực lượng bán hàng (Sales Force Automation) và phân phối dược phẩm của công ty An Minh Medtech. Hệ thống số hóa toàn bộ quy trình từ lập kế hoạch viếng thăm → tạo đơn hàng → quản lý kho → báo cáo KPI cho đội ngũ Trình dược viên (TDV).

### Quy mô thiết kế
| Chỉ số | Giá trị |
|---|---|
| Người dùng | ~100–1.000 users |
| Khách hàng (Pharmacy) | ~10.000+ nhà thuốc/phòng khám |
| Sản phẩm | ~1.000+ SKU |
| Đơn hàng/tháng | ~50.000+ |
| Database Models | 63 models |
| API Endpoints | 36+ route groups (~200+ endpoints) |

### URL Hệ thống
| Môi trường | URL |
|---|---|
| Production (Public) | https://dms.ammedtech.com |
| Admin Panel | https://dms.ammedtech.com/Anminh/admin |
| Local Development | http://localhost:3099 |
| Backend API | http://localhost:5001/api |

---

## 2. KIẾN TRÚC KỸ THUẬT

### Stack công nghệ

#### Backend
| Thành phần | Công nghệ | Ghi chú |
|---|---|---|
| Runtime | Node.js 20 | ESM modules |
| Framework | Express.js 4.x | REST API |
| ORM | Prisma 5.x | Type-safe queries |
| Database | PostgreSQL 15 | Port 5433 |
| Cache | Redis (ioredis) | Port 6379 |
| Auth | JWT (jsonwebtoken) | 7-day expiry |
| Password | bcryptjs | Salt rounds 10 |
| File upload | Multer | /uploads dir |
| Excel | exceljs + xlsx | Import/Export |
| Logging | Winston | File + Console |
| Validation | express-validator | Request validation |
| Security | helmet + cors + rate-limit | 200 req/15min |

#### Frontend Web
| Thành phần | Công nghệ | Ghi chú |
|---|---|---|
| Framework | React 18.2 | SPA |
| Routing | React Router v6 | Client-side |
| HTTP Client | Fetch API / Axios | JWT header |
| Maps | Leaflet + React Leaflet | GPS tracking |
| Charts | Recharts | Dashboard charts |
| Excel | xlsx | Export reports |
| Mobile Bridge | Capacitor 7.4 | Android APK |
| Build | react-app-rewired | CRA override |

#### Mobile App (Expo)
| Thành phần | Công nghệ |
|---|---|
| Framework | React Native 0.81 + Expo 54 |
| Navigation | React Navigation v7 |
| Maps | react-native-maps |
| Camera | expo-camera + expo-image-picker |
| Location | expo-location |
| Storage | AsyncStorage |

#### Infrastructure
| Thành phần | Công nghệ | Ghi chú |
|---|---|---|
| Container | Docker + Docker Compose | 7 services |
| Web Server | Nginx Alpine | Serve SPA + Proxy API |
| Tunnel | Cloudflare Tunnel | HTTPS public access |
| OS | Windows (Docker Desktop) | Server hiện tại |

### Sơ đồ kiến trúc
```
Internet → Cloudflare CDN/Tunnel (dms.ammedtech.com)
                    ↓
            [dms_tunnel container]
                    ↓
            [dms_frontend - Nginx:80]
            ├── Serve React SPA (/)
            └── Proxy API (/api) → [dms_backend:5000]
                                        ↓
                              [dms_postgres:5432]
                              [dms_redis:6379]
```

---

## 3. PHÂN TÍCH CHỨC NĂNG THEO ROLE

### 3.1 ADMIN (1 user — ADMIN/Admin@123)
**Quyền:** Toàn bộ hệ thống, không giới hạn dữ liệu

| Khu vực | Chức năng |
|---|---|
| Dashboard | Xem tổng quan toàn hệ thống: doanh số, đơn hàng, khách hàng, TDV hoạt động |
| Quản lý Users | CRUD tất cả users, phân role, gán Manager, gán Region |
| Quản lý Khách hàng | Xem/sửa/xóa tất cả pharmacy toàn quốc |
| Quản lý Sản phẩm | CRUD sản phẩm, nhóm SP, danh mục, import Excel |
| Quản lý Đơn hàng | Xem/duyệt/hủy tất cả đơn hàng |
| Quản lý Kho | CRUD kho, nhập/xuất/chuyển kho, xem tồn kho |
| KPI | Tạo target KPI, xem kết quả, duyệt thưởng |
| Lộ trình | Xem bản đồ toàn bộ TDV, quản lý tuyến đường |
| Khuyến mãi | Tạo/quản lý chương trình KM, loyalty |
| Báo cáo | Tất cả báo cáo: doanh số, viếng thăm, tồn kho, compliance |
| Cài đặt | System settings, phân quyền, org structure |
| AOP Planning | Lập kế hoạch kinh doanh năm (AOP), phân tích thị trường |
| Import/Export | Import data từ Excel, export báo cáo |
| Phê duyệt | Duyệt tất cả yêu cầu (đơn hàng, thưởng, etc.) |

### 3.2 MANAGER (SS001/Admin@123)
**Quyền:** Xem và quản lý dữ liệu của team mình

| Khu vực | Chức năng |
|---|---|
| Dashboard | Xem dữ liệu toàn team trực thuộc |
| Khách hàng | Xem khách hàng của team, không xóa |
| Đơn hàng | Xem + duyệt đơn hàng của team |
| KPI | Xem KPI của từng TDV trong team |
| Analytics | Phân tích hiệu suất team |
| Lộ trình | Xem bản đồ vị trí TDV đang check-in |
| Báo cáo | Báo cáo theo vùng, theo team |

### 3.3 SS — Sales Supervisor (SS002, SS003/Admin@123)
**Quyền:** Tương tự MANAGER, giám sát nhóm TDV nhỏ hơn

### 3.4 TDV — Trình dược viên (TDV001–TDV030/123456)
**Quyền:** Chỉ dữ liệu của bản thân

| Khu vực | Chức năng |
|---|---|
| Home | Dashboard cá nhân: tiến độ KPI tháng, kế hoạch hôm nay |
| Bản đồ | Xem vị trí khách hàng được phân công, route hôm nay |
| Khách hàng | Xem danh sách KH được phân công, tạo KH mới |
| Tạo đơn | Chọn KH → chọn SP → áp khuyến mãi → xác nhận |
| Viếng thăm | Check-in/Check-out tại nhà thuốc, chụp ảnh |
| KPI | Xem target và kết quả thực tế của bản thân |
| Khuyến mãi | Xem các chương trình KM đang áp dụng |
| Sản phẩm | Xem catalogue sản phẩm |
| Analytics | Xem dashboard cá nhân |
| Chat | Nhắn tin với Manager/Admin |
| Profile | Xem thông tin cá nhân |

### 3.5 DRIVER (TX001–TX003/123456)
**Quyền:** Cơ bản — giao diện TDV, không có quyền tạo đơn
- Xem lịch giao hàng
- Check-in/out điểm giao
- Cập nhật trạng thái giao hàng

---

## 4. PHÂN TÍCH CHI TIẾT TỪNG MODULE

### 4.1 MODULE AUTHENTICATION (Xác thực)

**Luồng đăng nhập:**
```
User nhập employeeCode + password
    → POST /api/auth/login
    → Tìm user (case-insensitive) theo employeeCode hoặc username
    → So khớp password (bcrypt.compare)
    → Tạo JWT token (7 ngày)
    → Trả về { token, user: { id, name, role, ... } }
    → Frontend lưu vào localStorage
    → Redirect theo role:
        ADMIN/MANAGER → /Anminh/admin/dashboard
        TDV/DRIVER → /home
```

**Đặc điểm:**
- Không có self-registration — chỉ Admin tạo user
- Token lưu localStorage (không HttpOnly cookie) → dễ bị XSS
- Không có refresh token — hết hạn phải login lại
- Không có 2FA

---

### 4.2 MODULE QUẢN LÝ KHÁCH HÀNG (Pharmacy)

**Dữ liệu lưu trữ:** 50+ fields bao gồm:
- Thông tin cơ bản: tên, mã, địa chỉ đầy đủ (tỉnh/quận/phường), tọa độ GPS
- Thông tin kinh doanh: loại KH (pharmacy/clinic/hospital), kênh (ETC/OTC), phân khúc
- Thông tin tài chính: hạn mức tín dụng, điều khoản thanh toán
- Giấy phép: số GP, ngày hết hạn, tên dược sĩ
- Lịch sử: ngày đặt hàng cuối, ngày viếng thăm cuối, tần suất ghé thăm

**Phân công KH:**
- Mỗi KH được gán cho 1 TDV chính qua `CustomerAssignment`
- KH có thể nằm trong Territory → gán cho TDV theo territory
- Admin có thể xem toàn bộ, TDV chỉ thấy KH được phân công

**Chức năng:**
- ✅ CRUD đầy đủ
- ✅ Filter theo territory, search theo tên/mã
- ✅ Xem lịch sử đơn hàng, viếng thăm
- ✅ GPS location (lat/lng) cho bản đồ
- ✅ Tạo KH mới từ TDV (auto-assign cho người tạo)
- ⚠️ Chưa có phân khúc tự động theo doanh số

---

### 4.3 MODULE QUẢN LÝ SẢN PHẨM

**Cấu trúc phân cấp:**
```
ProductGroup (Nhóm SP)
    └── Category (Danh mục — có thể lồng nhau)
            └── Product (Sản phẩm — 40+ fields)
                    └── ProductPrice (Bảng giá theo thời gian)
                    └── PharmacyProductPrice (Giá riêng theo KH)
                    └── ProductBatch (Lô hàng)
                    └── ProductBundleItem (Combo)
```

**Fields sản phẩm quan trọng:**
- Giá: price, costPrice, retailPrice, wholesalePrice
- Dược: registrationNo, manufacturer, countryOfOrigin, isPrescription, isRefrigerated, shelfLife, vat
- Tồn kho: minStock, maxStock
- Trạng thái: isActive

**Chức năng:**
- ✅ CRUD sản phẩm, nhóm, danh mục
- ✅ Import từ Excel
- ✅ Soft delete (isActive = false)
- ✅ Giá theo KH (PharmacyProductPrice)
- ✅ Quản lý lô hàng (batch)
- ⚠️ Chưa có barcode/QR scan
- ⚠️ Chưa có hình ảnh sản phẩm đầy đủ

---

### 4.4 MODULE ĐƠN HÀNG

**Trạng thái đơn hàng:**
```
PENDING → CONFIRMED → DELIVERED → CANCELLED
                ↓
        (Tự động xuất kho khi CONFIRMED)
```

**Luồng tạo đơn (TDV):**
```
Chọn khách hàng
    → Chọn sản phẩm + số lượng
    → Hệ thống tính giá (có áp giá KH nếu có)
    → Áp dụng khuyến mãi (tự động tính discount)
    → Review modal (xem lại tổng tiền)
    → Submit → POST /api/orders
    → Order status = PENDING
```

**Validation đơn hàng:**
- Phải có ít nhất 1 sản phẩm
- Số lượng phải là số nguyên dương
- Product ID phải tồn tại
- Chỉ TDV/ADMIN/MANAGER được tạo đơn

**Chức năng:**
- ✅ CRUD đơn hàng
- ✅ Auto-tính tổng tiền
- ✅ Auto-xuất kho khi confirm
- ✅ Filter theo status, pharmacy, date range
- ✅ Pagination
- ✅ Invoice view
- ⚠️ Chưa có tích hợp thanh toán thực tế
- ⚠️ Chưa có tracking vận chuyển

---

### 4.5 MODULE QUẢN LÝ KHO

**Cấu trúc:**
```
Warehouse (Kho)
    └── InventoryItem (Tồn kho theo sản phẩm)
            └── ProductBatch (Lô hàng — có expiry date)
    └── InventoryTransaction (Lịch sử giao dịch)
```

**Loại giao dịch kho:**
- `IMPORT` — Nhập hàng
- `EXPORT` — Xuất hàng (tự động khi order CONFIRMED)
- `TRANSFER` — Chuyển kho (từ kho A → kho B)
- `ADJUSTMENT` — Điều chỉnh tồn kho
- `RETURN` — Hàng trả lại

**Cảnh báo tự động:**
- `isLowStock` — Tồn kho dưới mức minStock
- `isOverStock` — Tồn kho trên mức maxStock
- Hàng sắp hết hạn (expiringSoon filter)

**Chức năng:**
- ✅ Multi-warehouse support
- ✅ Batch tracking với expiry date
- ✅ Auto-deduct khi confirm order
- ✅ Low stock alerts
- ✅ Inventory dashboard (total value, low stock count)
- ✅ Transaction history với audit trail
- ⚠️ Chưa có cycle count / stocktake
- ⚠️ Chưa có nhập kho từ PO (Purchase Order)

---

### 4.6 MODULE VIẾNG THĂM & LỘ TRÌNH

**Luồng viếng thăm:**
```
Hệ thống sinh VisitPlan (scheduled)
    → TDV xem lịch hôm nay
    → Check-in (ghi lat/lng, timestamp)
    → Thực hiện công việc (chụp ảnh, tạo đơn)
    → Check-out (ghi notes, timestamp)
    → Status: PLANNED → IN_PROGRESS → COMPLETED/MISSED
```

**Tần suất viếng thăm:**
- `F-1` — Mỗi tuần 1 lần
- `F-2-ODD` — 2 tuần 1 lần (tuần lẻ)
- `F-2-EVEN` — 2 tuần 1 lần (tuần chẵn)
- `F-MONTHLY` — Mỗi tháng 1 lần

**Route Management nâng cao:**
```
RouteTemplate (Mẫu lộ trình)
    └── RouteStop (Điểm dừng theo thứ tự, có giờ đến dự kiến)
DailyRoute (Lộ trình ngày cụ thể)
    └── Visit (Từng lần ghé thăm thực tế)
```

**Chức năng:**
- ✅ Sinh lịch tự động theo tần suất
- ✅ GPS check-in/check-out
- ✅ Lịch hôm nay (planned + unplanned)
- ✅ Route template với thứ tự ghé thăm
- ✅ Admin xem bản đồ real-time TDV
- ✅ Route summary cho báo cáo
- ⚠️ Chưa có tối ưu lộ trình tự động (TSP/OSRM)
- ⚠️ Chưa có push notification nhắc lịch

---

### 4.7 MODULE KPI & THƯỞNG

**Cấu trúc KPI:**
```
KpiTarget (Chỉ tiêu)
    → Period: MONTH / QUARTER / YEAR
    → Metrics: targetSales, targetOrders, targetVisits, targetNewCustomers
KpiResult (Kết quả thực tế)
    → Tính achievement rate = (actual/target) * 100
Incentive (Thưởng)
    → Status: PENDING → APPROVED → PAID
```

**Chức năng:**
- ✅ Tạo target KPI theo người + kỳ
- ✅ Tự động tính kết quả
- ✅ Dashboard KPI cá nhân cho TDV
- ✅ Admin xem KPI tổng hợp
- ✅ Workflow thưởng: tạo → duyệt → thanh toán
- ⚠️ Chưa có KPI tự động tính theo real-time
- ⚠️ Chưa có phân tích trend KPI theo thời gian

---

### 4.8 MODULE KHUYẾN MÃI & LOYALTY

**Loại khuyến mãi:**
- Giảm % trên tổng đơn
- Giảm số tiền cố định
- Tặng quà (Buy X Get Y)
- Theo sản phẩm cụ thể (PromotionItem)
- Theo phân khúc KH (customerSegmentIds)
- Theo khu vực (territoryIds)

**Loyalty Program:**
```
LoyaltyPoint (Điểm tích lũy KH)
    └── LoyaltyTransaction (Lịch sử earn/redeem)
LoyaltyReward (Phần thưởng đổi điểm)
    └── LoyaltyRedemption (Lịch sử đổi thưởng)
```

**Chức năng:**
- ✅ Multiple discount types
- ✅ Time-based (startDate/endDate)
- ✅ Customer segment targeting
- ✅ Territory targeting
- ✅ Loyalty points tracking
- ✅ Reward redemption workflow
- ⚠️ Chưa tự động áp KM khi tạo đơn (manual apply)
- ⚠️ Chưa có notification KM đến KH

---

### 4.9 MODULE BÁO CÁO & ANALYTICS

**Các báo cáo có sẵn:**
| Báo cáo | Mô tả |
|---|---|
| Sales Report | Doanh số theo TDV, khu vực, sản phẩm, kỳ |
| Visit Report | Tỷ lệ hoàn thành viếng thăm, coverage rate |
| Inventory Report | Tồn kho, hàng sắp hết hạn, giá trị kho |
| KPI Report | Hiệu suất team, cá nhân |
| BizReview | Business Review — phân tích thị trường |
| AOP Planning | Kế hoạch kinh doanh năm |
| Revenue Stats | Doanh thu theo vùng/territory |
| Analytics Dashboard | Biểu đồ tổng hợp (Recharts) |

**Xuất dữ liệu:**
- Excel export
- PDF (đang phát triển)

---

### 4.10 MODULE TỔ CHỨC (Org Structure)

**Phân cấp địa lý/kinh doanh:**
```
Region (Vùng kinh doanh)
    └── BusinessUnit (Đơn vị kinh doanh)
            └── Territory (Khu vực/Địa bàn)
                    └── Pharmacy (Khách hàng)
```

**Phân cấp nhân sự:**
```
ADMIN
    └── MANAGER (RSM/ASM)
            └── SS (Sales Supervisor)
                    └── TDV (Trình dược viên)
                    └── DRIVER (Tài xế)
```

**Data scoping theo hierarchy:**
- ADMIN/BU_HEAD/CEO → xem toàn bộ dữ liệu
- MANAGER → xem dữ liệu của subordinates (đệ quy)
- TDV → chỉ xem dữ liệu của mình
- Thuật toán: Single query + in-memory BFS traversal (tối ưu N+1)

---

### 4.11 MODULE NHẮN TIN (Chat)

**Chức năng:**
- Nhắn tin 1-1 giữa TDV ↔ Manager ↔ Admin
- Danh sách contacts
- Đánh dấu đã đọc
- Lịch sử tin nhắn

**Hạn chế:**
- ⚠️ Không có real-time (WebSocket) — phải refresh
- ⚠️ Không có thông báo push

---

### 4.12 MODULE IMPORT/EXPORT EXCEL

**Import:**
- Sản phẩm từ file Excel
- Khách hàng từ file Excel (template AM_Cus.xlsx)
- Lộ trình từ file Excel

**Export:**
- Báo cáo doanh số → Excel
- Backup database → SQL
- Data export → Excel

**Template chuẩn:**
- ExcelTemplate model định nghĩa columns, validations
- Server-side validation trước khi import

---

## 5. DATABASE SCHEMA — PHÂN TÍCH ĐẦY ĐỦ

### 5.1 Thống kê tổng quan
| Chỉ số | Số lượng |
|---|---|
| Tổng models | 63 |
| Models core business | 25 |
| Models support/config | 15 |
| Models org structure | 10 |
| Models finance/analytics | 13 |

### 5.2 Nhóm models theo domain

#### USER & ORG (8 models)
| Model | Mô tả | Fields chính |
|---|---|---|
| User | Tài khoản người dùng | id, username, employeeCode, password, name, role, managerId, regionId, isActive |
| Region | Vùng kinh doanh | id, code, name, managerId, targetRevenue, currentRevenue |
| BusinessUnit | Đơn vị kinh doanh | id, code, name, regionId, managerId, targetRevenue |
| Territory | Khu vực địa bàn | id, code, name, regionId, businessUnitId, assignedRepId, coverageRate |
| Channel | Kênh bán hàng | id, code, name, parentId, targetRevenue |
| CustomerSegment | Phân khúc KH | id, code, name, minOrderAmount, benefits |
| Role | Vai trò hệ thống | id, code, name, level, parentId, dataScope |
| RoleUser | Gán role cho user | id, userId, roleId, isPrimary |

#### CUSTOMER (4 models)
| Model | Mô tả | Fields chính |
|---|---|---|
| Pharmacy | Khách hàng/Nhà thuốc | 50+ fields: name, code, address, GPS, type, channel, segment, license, credit |
| CustomerAssignment | Phân công KH | id, userId, pharmacyId, territoryId, isActive |
| PharmacyRepPharmacy | Junction TDV-KH | id, userId, pharmacyId |
| RevenueStat | Thống kê doanh thu | id, period, totalRevenue, regionId, territoryId, userId |

#### PRODUCT (8 models)
| Model | Mô tả | Fields chính |
|---|---|---|
| Product | Sản phẩm | 40+ fields: sku, name, price, costPrice, groupId, categoryId, isPrescription, vat |
| ProductGroup | Nhóm sản phẩm | id, code, name, order, isActive |
| Category | Danh mục | id, code, name, parentId (self-ref) |
| ProductPrice | Bảng giá | id, productId, price, effectiveDate, endDate |
| PharmacyProductPrice | Giá theo KH | id, pharmacyId, productId, price |
| ProductBatch | Lô hàng | id, productId, batchNumber, expiryDate, currentQuantity, warehouseId |
| ProductBundleItem | Combo SP | parentId, childId, quantity |
| ExcelTemplate | Template import | id, code, name, entity, columns, validations |

#### INVENTORY (3 models)
| Model | Mô tả | Fields chính |
|---|---|---|
| Warehouse | Kho hàng | id, code, name, type, address, province, managerId |
| InventoryItem | Tồn kho | id, productId, warehouseId, currentQty, avgCostPrice, isLowStock |
| InventoryTransaction | Giao dịch kho | id, productId, type, quantity, orderId, fromWarehouseId, toWarehouseId |

#### ORDER (3 models)
| Model | Mô tả | Fields chính |
|---|---|---|
| Order | Đơn hàng | id, orderNumber, userId, pharmacyId, status, totalAmount, paymentStatus |
| OrderItem | Chi tiết đơn | id, orderId, productId, quantity, price, subtotal, discount |
| Payment | Thanh toán | id, orderId, amount, method, status, transactionId |

#### VISIT & ROUTE (6 models)
| Model | Mô tả | Fields chính |
|---|---|---|
| Route | Lộ trình TDV | id, userId, pharmacyId, dayOfWeek, frequency, visitOrder |
| VisitPlan | Kế hoạch ghé thăm | id, userId, pharmacyId, visitDate, status, checkIn/OutTime, GPS coords |
| RouteTemplate | Mẫu lộ trình | id, code, territoryId, assignedRepId, dayOfWeek, estimatedDuration |
| RouteStop | Điểm dừng | id, routeTemplateId, customerId, sequence, plannedArrival |
| DailyRoute | Lộ trình ngày | id, date, repId, templateId, status, plannedStops, completedStops |
| Visit | Lần viếng thực tế | id, dailyRouteId, customerId, actualArrival, checkInLat/Lng, status |

#### KPI & INCENTIVE (3 models)
| Model | Mô tả | Fields chính |
|---|---|---|
| KpiTarget | Chỉ tiêu KPI | id, userId, period, periodType, targetSales, targetOrders, targetVisits |
| KpiResult | Kết quả KPI | id, userId, period, actualSales, actualOrders, achievementRate |
| Incentive | Thưởng | id, userId, period, kpiResultId, amount, type, status |

#### PROMOTION & LOYALTY (6 models)
| Model | Mô tả | Fields chính |
|---|---|---|
| Promotion | Chương trình KM | id, code, name, type, discountType, discountValue, startDate, endDate |
| PromotionItem | SP áp dụng KM | id, promotionId, productId, quantity, discountValue |
| PromotionApplication | KM đã dùng | id, promotionId, orderId, discountAmount |
| LoyaltyPoint | Điểm tích lũy KH | id, pharmacyId, points, earnedPoints, usedPoints |
| LoyaltyReward | Phần thưởng | id, name, pointsRequired, rewardType, stock |
| LoyaltyRedemption | Đổi thưởng | id, pharmacyId, rewardId, pointsUsed, status |

#### COMMUNICATION & APPROVAL (4 models)
| Model | Mô tả | Fields chính |
|---|---|---|
| Message | Tin nhắn nội bộ | id, senderId, receiverId, subject, content, isRead |
| ApprovalRequest | Yêu cầu phê duyệt | id, requesterId, type, referenceId, status, currentApproverId |
| ApprovalAction | Hành động duyệt | id, requestId, approverId, action, comment |
| TradeActivity | Hoạt động TM | id, code, name, type, location, startDate, budget |

#### CONFIG & SYSTEM (8 models)
| Model | Mô tả |
|---|---|
| SystemSetting | Cài đặt hệ thống (key-value) |
| PermissionConfig | Cấu hình quyền theo role |
| ReportTemplate | Mẫu báo cáo |
| ExcelTemplate | Mẫu import Excel |
| AssignmentRule | Quy tắc phân công tự động |
| RolePermission | Quyền chi tiết theo role |
| Country, GeoRegion | Dữ liệu địa lý |

---

## 6. API BACKEND — TOÀN BỘ ENDPOINTS

### 6.1 Authentication
| Method | Endpoint | Auth | Mô tả |
|---|---|---|---|
| POST | /api/auth/login | ❌ | Đăng nhập → JWT token |
| GET | /api/auth/login | ❌ | Info về login endpoint |

### 6.2 Users
| Method | Endpoint | Auth | Mô tả |
|---|---|---|---|
| GET | /api/users | ✅ | Danh sách users (scoped) |
| GET | /api/users/profile | ✅ | Profile + KPI tháng hiện tại |
| PUT | /api/users/profile | ✅ | Cập nhật profile |
| GET | /api/users/admin/users | 🔒 Admin | Tất cả users |
| POST | /api/users/admin/users | 🔒 Admin | Tạo user mới |
| PUT | /api/users/admin/users/:id | 🔒 Admin | Cập nhật user |
| DELETE | /api/users/admin/users/:id | 🔒 Admin | Xóa user |

### 6.3 Pharmacies (Customers)
| Method | Endpoint | Auth | Mô tả |
|---|---|---|---|
| GET | /api/pharmacies | ✅ | Danh sách KH (scoped) |
| GET | /api/pharmacies/summary | ✅ | Tổng số KH |
| GET | /api/pharmacies/admin/all | 🔒 Admin | Tất cả KH |
| GET | /api/pharmacies/:id | ✅ | Chi tiết KH |
| POST | /api/pharmacies | ✅ | Tạo KH mới |
| PUT | /api/pharmacies/:id | ✅ | Cập nhật KH |
| DELETE | /api/pharmacies/:id | 🔒 Admin | Xóa KH |

### 6.4 Products
| Method | Endpoint | Auth | Mô tả |
|---|---|---|---|
| GET | /api/products | ✅ | Danh sách SP |
| GET | /api/products/:id | ✅ | Chi tiết SP |
| GET | /api/products/groups | ✅ | Nhóm SP (cached) |
| GET | /api/products/categories | ✅ | Danh mục |
| POST | /api/products/admin/products | 🔒 Admin | Tạo SP |
| PUT | /api/products/admin/products/:id | 🔒 Admin | Cập nhật SP |
| DELETE | /api/products/admin/products/:id | 🔒 Admin | Xóa SP (soft) |
| POST | /api/products/admin/products/import | 🔒 Admin | Import Excel |
| POST/PUT/DELETE | /api/products/admin/groups/* | 🔒 Admin | CRUD nhóm SP |
| POST/PUT/DELETE | /api/products/admin/categories/* | 🔒 Admin | CRUD danh mục |

### 6.5 Orders
| Method | Endpoint | Auth | Mô tả |
|---|---|---|---|
| GET | /api/orders | ✅ | Danh sách đơn (scoped) |
| GET | /api/orders/summary | ✅ | Tổng doanh số |
| GET | /api/orders/:id | ✅ | Chi tiết đơn |
| POST | /api/orders | ✅ TDV | Tạo đơn hàng |
| PUT | /api/orders/:id | ✅ | Cập nhật đơn (PENDING) |
| PUT | /api/orders/:id/status | 🔒 Admin/Mgr | Cập nhật status |
| DELETE | /api/orders/:id | ✅ | Xóa đơn (PENDING) |

### 6.6 Inventory
| Method | Endpoint | Auth | Mô tả |
|---|---|---|---|
| GET | /api/inventory/warehouses | ✅ | Danh sách kho |
| POST | /api/inventory/warehouses | 🔒 Admin | Tạo kho |
| PUT | /api/inventory/warehouses/:id | 🔒 Admin | Cập nhật kho |
| DELETE | /api/inventory/warehouses/:id | 🔒 Admin | Xóa kho |
| GET | /api/inventory/stock | ✅ | Tồn kho |
| GET | /api/inventory/batches | ✅ | Lô hàng |
| GET | /api/inventory/dashboard | ✅ | Dashboard kho |
| GET | /api/inventory/transactions | ✅ | Lịch sử giao dịch |
| POST | /api/inventory/transactions | ✅ | Tạo giao dịch |

### 6.7 Visit Plans
| Method | Endpoint | Auth | Mô tả |
|---|---|---|---|
| GET | /api/visit-plans | ✅ | Danh sách visit plans |
| POST | /api/visit-plans | ✅ | Tạo visit plan |
| PUT | /api/visit-plans/:id | ✅ | Cập nhật |
| DELETE | /api/visit-plans/:id | ✅ | Xóa |
| POST | /api/visit-plans/generate | ✅ | Sinh lịch tự động |
| POST | /api/visit-plans/check-in | ✅ | Check-in GPS |
| POST | /api/visit-plans/check-out | ✅ | Check-out |
| GET | /api/visit-plans/current/:userId | ✅ | Visit hiện tại |
| GET | /api/visit-plans/daily/:userId | ✅ | Lịch hôm nay |
| GET | /api/visit-plans/route-summary | 🔒 Admin | Route summary |

### 6.8 KPI
| Method | Endpoint | Auth | Mô tả |
|---|---|---|---|
| GET | /api/kpi/summary | ✅ | KPI summary |
| GET | /api/kpi/targets | ✅ | Danh sách targets |
| POST | /api/kpi/targets | 🔒 Admin | Tạo target |
| GET | /api/kpi/results | ✅ | Kết quả KPI |
| POST | /api/kpi/calculate/:id | 🔒 Admin | Tính KPI |
| GET/POST | /api/kpi/incentives | ✅ | Thưởng |
| PUT | /api/kpi/incentives/:id/approve | 🔒 Admin | Duyệt thưởng |
| PUT | /api/kpi/incentives/:id/pay | 🔒 Admin | Thanh toán |

### 6.9 Reports & Analytics
| Method | Endpoint | Auth | Mô tả |
|---|---|---|---|
| GET | /api/reports/sales | ✅ | Báo cáo doanh số |
| GET | /api/reports/visits | ✅ | Báo cáo viếng thăm |
| GET | /api/reports/inventory | ✅ | Báo cáo kho |
| GET | /api/reports/dashboard | ✅ | Dashboard summary |
| GET | /api/reports/export | ✅ | Export Excel |
| GET | /api/analytics/dashboard | ✅ | Analytics charts |
| GET | /api/analytics/report | ✅ | Analytics report |
| GET | /api/revenue | ✅ | Revenue stats |

### 6.10 Org Structure
| Endpoint Group | Auth | Mô tả |
|---|---|---|
| /api/regions | ✅ | CRUD Vùng |
| /api/business-units | ✅ | CRUD Business Unit |
| /api/territories | ✅ | CRUD Territory |
| /api/customer-assignments | ✅ | CRUD Phân công KH |
| /api/customer-segments | ✅ | CRUD Phân khúc |
| /api/org-structure | 🔒 Admin | Org chart management |
| /api/role-hierarchy | 🔒 Admin | Phân cấp vai trò |
| /api/reporting-line | 🔒 Admin | Cấu trúc báo cáo |
| /api/assignment-rules | 🔒 Admin | Quy tắc phân công |

### 6.11 Promotions & Loyalty
| Endpoint Group | Auth | Mô tả |
|---|---|---|
| /api/promotions | ✅ | CRUD Khuyến mãi |
| /api/loyalty | ✅ | CRUD Loyalty program |

### 6.12 System & Communication
| Endpoint Group | Auth | Mô tả |
|---|---|---|
| /api/messages | ✅ | CRUD Tin nhắn |
| /api/approvals | ✅ | Workflow phê duyệt |
| /api/trade-activities | ✅ | Hoạt động thương mại |
| /api/permissions | 🔒 Admin | Quản lý quyền |
| /api/settings | 🔒 Admin | System settings |
| /api/system | ✅ | Health check, backup |
| /api/upload | ✅ | Upload file/ảnh |
| /api/excel | ✅ | Import/Export Excel |

---

## 7. SECURITY & PHÂN QUYỀN

### 7.1 Authentication
| Khía cạnh | Hiện tại | Đánh giá |
|---|---|---|
| Token type | JWT (HS256) | ✅ Đủ dùng |
| Token storage | localStorage | ⚠️ Dễ bị XSS |
| Token expiry | 7 ngày | ⚠️ Dài, không có refresh |
| Password hashing | bcryptjs rounds=10 | ✅ Tốt |
| Rate limiting | 200 req/15min | ✅ Có nhưng theo IP |
| HTTPS | Cloudflare | ✅ |
| 2FA | ❌ Chưa có | 🔴 Cần cho Admin |
| Session management | ❌ Không có | ⚠️ Không thể force logout |

### 7.2 Authorization
| Role | Data Access | Admin Panel | Tạo User |
|---|---|---|---|
| ADMIN | Full | ✅ | ✅ |
| MANAGER | Team data | ✅ | ❌ |
| SS | Team data | ✅ | ❌ |
| TDV | Own data | ❌ | ❌ |
| DRIVER | Own data | ❌ | ❌ |

### 7.3 Security Headers (Helmet)
- X-Frame-Options: SAMEORIGIN
- X-Content-Type-Options: nosniff
- Content Security Policy: configured
- CORS: whitelist dms.ammedtech.com + localhost

### 7.4 Điểm cần cải thiện bảo mật
1. **Token không revocable** — cần Redis blacklist hoặc refresh token
2. **localStorage** — nên dùng HttpOnly cookie
3. **Không có 2FA** — critical cho Admin account
4. **JWT secret weak default** — `change_this_to_a_strong_secret...`
5. **Không có audit log** — cần log ai làm gì, khi nào

---

## 8. ĐIỂM MẠNH HIỆN TẠI

### ✅ Kiến trúc
- Tách biệt rõ Backend/Frontend/Mobile
- Docker hóa hoàn toàn, dễ deploy
- Cloudflare Tunnel — không cần mở port, HTTPS tự động
- Redis cache giảm tải DB

### ✅ Business Logic
- Data scoping theo hierarchy (không lộ dữ liệu chéo)
- Multi-warehouse inventory
- Batch tracking với expiry date
- Promotion engine đa dạng
- KPI + Incentive workflow đầy đủ
- Route template + daily route management

### ✅ Code Quality
- Prisma ORM type-safe
- express-validator trên tất cả inputs
- Winston logging
- ESM modules
- Single query optimization (tránh N+1)

### ✅ UX/UI
- Mobile-first design
- Offline-capable (Capacitor)
- GPS tracking real-time
- Recharts cho visualization
- Leaflet maps tích hợp

---

## 9. ĐIỂM YẾU & VẤN ĐỀ TỒN TẠI

### 🔴 Critical (Ảnh hưởng trực tiếp production)

| # | Vấn đề | Ảnh hưởng | Giải pháp |
|---|---|---|---|
| 1 | JWT lưu localStorage | XSS có thể đánh cắp token | Chuyển sang HttpOnly cookie |
| 2 | Không có refresh token | User bị logout sau 7 ngày | Implement refresh token |
| 3 | JWT_SECRET default yếu | Dễ bị brute force | Đổi thành random 64 chars |
| 4 | Không có 2FA | Admin bị compromise dễ | Thêm TOTP/OTP |
| 5 | Không revoke token | Không force logout được | Redis token blacklist |

### 🟡 High (Ảnh hưởng chức năng chính)

| # | Vấn đề | Ảnh hưởng |
|---|---|---|
| 6 | Chat không realtime | UX kém — phải refresh thủ công |
| 7 | Không push notification | TDV bỏ lỡ thông báo quan trọng |
| 8 | KM chưa auto-apply | TDV phải tự chọn KM khi đặt hàng |
| 9 | Không có offline mode mobile | App không dùng được mất mạng |
| 10 | Dashboard.js bị disabled | /api/dashboard bị comment out |
| 11 | Không có audit log | Không biết ai sửa/xóa dữ liệu |
| 12 | Password hash placeholder | 37 users seed có hash giả (đã fix) |

### 🟢 Medium (Cải thiện trải nghiệm)

| # | Vấn đề |
|---|---|
| 13 | Route optimization chưa có (manual ordering only) |
| 14 | Không có barcode scan cho sản phẩm |
| 15 | Export PDF chưa implement |
| 16 | AOP Planning chưa kết nối với KPI targets thực tế |
| 17 | Employee model trong dataScope.js chưa liên kết hoàn toàn với User |
| 18 | Duplicate imports trong api.js (stations, routes) |
| 19 | Bundle size lớn (942KB gzip) — cần code splitting |
| 20 | Không có E2E tests |

---

## 10. LỘ TRÌNH NÂNG CẤP ĐỀ XUẤT

### PHASE 1 — Bảo mật & Ổn định (1-2 tháng)
**Ưu tiên cao nhất — thực hiện ngay**

- [ ] **Đổi JWT sang HttpOnly cookie** + refresh token (7 ngày → 1 giờ access + 30 ngày refresh)
- [ ] **2FA cho Admin** — TOTP (Google Authenticator)
- [ ] **Audit Log** — ghi lại mọi thao tác CRUD với user + timestamp
- [ ] **Token blacklist** — Redis store để force logout
- [ ] **Rate limiting theo user** (không chỉ theo IP)
- [ ] **Đổi JWT_SECRET** — 64 chars random trong .env
- [ ] **Fix dashboard route** — uncomment và sửa import errors
- [ ] **E2E health check endpoint** — kiểm tra DB + Redis

---

### PHASE 2 — Real-time & Mobile (2-3 tháng)

- [ ] **WebSocket (Socket.io)** — Chat real-time + notification
- [ ] **Push Notification** — Firebase Cloud Messaging (FCM)
  - Nhắc lịch viếng thăm sáng mỗi ngày
  - Thông báo đơn hàng mới được duyệt
  - Alert hàng sắp hết hạn
- [ ] **Offline mode Mobile** — IndexedDB/SQLite sync
  - TDV làm việc không cần internet
  - Sync khi có kết nối
- [ ] **Barcode/QR scan** — Scan sản phẩm khi tạo đơn
- [ ] **Auto-apply promotion** — Tự động áp KM tốt nhất khi tạo đơn

---

### PHASE 3 — SFA Nâng cao (3-4 tháng)

- [ ] **Route Optimization** — Tích hợp OSRM/Google Maps để tối ưu lộ trình
  - Sắp xếp thứ tự ghé thăm tối ưu (TSP)
  - Ước tính thời gian di chuyển
- [ ] **Customer Tier tự động** — Tự phân khúc A/B/C/D theo doanh số 3 tháng
- [ ] **Compliance Tracking** — Tỷ lệ coverage (% KH được ghé thăm đúng lịch)
- [ ] **Order Forecast** — Dự báo đơn hàng dựa trên lịch sử
- [ ] **Territory Balancing** — Công cụ phân bổ địa bàn cân bằng tải TDV
- [ ] **Competitor Tracking** — Ghi nhận thông tin đối thủ tại điểm bán

---

### PHASE 4 — ERP Integration (4-6 tháng)

- [ ] **Chuẩn hóa Customer model** — Chuyển Pharmacy → Customer đúng chuẩn CRM
  ```
  Thêm: taxCode, licenseExpiry, pharmacistName
  Thêm: creditLimit, paymentTerms, bankAccount
  Thêm: tags[], preferredVisitTime
  ```
- [ ] **Purchase Order (PO)** — Tạo PO từ nhà cung cấp → nhập kho
- [ ] **Accounts Receivable** — Quản lý công nợ, hạn mức tín dụng
- [ ] **Promotion Calendar** — Lịch KM theo mùa/sự kiện
- [ ] **Advanced Reports**:
  - Báo cáo tuân thủ (compliance report)
  - P&L theo khu vực
  - Market share analysis
  - Trend analysis (YoY, MoM)
- [ ] **Excel Templates chuẩn ERP** — Template import/export chuyên nghiệp
- [ ] **API Public** — RESTful API để tích hợp với ERP ngoài (SAP, MISA)

---

### PHASE 5 — Scale & Performance (6+ tháng)

- [ ] **Code splitting** — Giảm bundle size từ 942KB xuống < 300KB
- [ ] **Server-Side Rendering (SSR)** — Next.js cho Admin panel
- [ ] **Database optimization**:
  - Thêm indexes cho các trường filter phổ biến
  - Partitioning cho Order, InventoryTransaction
  - Read replicas cho báo cáo
- [ ] **Microservices** — Tách notification service, report service
- [ ] **CI/CD Pipeline** — GitHub Actions auto-deploy
- [ ] **Monitoring** — Grafana + Prometheus + Sentry
- [ ] **Load testing** — k6/Artillery cho production readiness
- [ ] **iOS app** — Build từ Capacitor cho App Store

---

### BẢNG TỔNG HỢP LỘ TRÌNH

| Phase | Thời gian | Effort | Tác động |
|---|---|---|---|
| 1 — Bảo mật & Ổn định | 1-2 tháng | Medium | 🔴 Critical |
| 2 — Real-time & Mobile | 2-3 tháng | High | 🟡 High |
| 3 — SFA Nâng cao | 3-4 tháng | High | 🟡 High |
| 4 — ERP Integration | 4-6 tháng | Very High | 🟢 Strategic |
| 5 — Scale & Performance | 6+ tháng | Medium | 🟢 Long-term |

---

## 📎 PHỤ LỤC

### A. Thông tin tài khoản hệ thống

| Role | Mã NV | Password | Mô tả |
|---|---|---|---|
| ADMIN | ADMIN | Admin@123 | Quản trị toàn hệ thống |
| MANAGER | SS001 | Admin@123 | Sales Manager |
| SS | SS002, SS003 | Admin@123 | Sales Supervisor |
| TDV | TDV001–TDV030 | 123456 | Trình dược viên |
| DRIVER | TX001–TX003 | 123456 | Tài xế giao hàng |

### B. Ports & Services

| Service | Container | Port | Mô tả |
|---|---|---|---|
| PostgreSQL | dms_postgres | 5433 | Database |
| Backend | dms_backend | 5001 | Node.js API |
| Frontend | dms_frontend | 3099 | React + Nginx |
| Redis | dms_redis | 6379 | Cache |
| Landing | dms_landing | 3000 | Landing page |
| Webapp | dms_webapp | 3001 | Web portal |
| Tunnel | dms_tunnel | — | Cloudflare HTTPS |

### C. Files quan trọng

| File | Mô tả |
|---|---|
| `docker-compose.yml` | Production — toàn bộ services |
| `DMS/backend/server.js` | Entry point backend |
| `DMS/backend/prisma/schema.prisma` | Database schema (63 models) |
| `DMS/frontend/src/App.js` | Router + Pages |
| `DMS/frontend/src/services/api.js` | API client layer |
| `DMS/frontend/nginx.conf` | Nginx config |
| `cloudflare-tunnel.yml` | Tunnel config |
| `tunnel-creds.json` | Tunnel credentials |
| `DMS_DOCUMENTATION.md` | Tài liệu kỹ thuật |
| `scripts/PUBLISH_PRODUCTION.bat` | Deploy production |

---

*Báo cáo được tạo tự động từ phân tích source code — 07/09/2026*  
*Cập nhật khi có thay đổi lớn về kiến trúc hoặc tính năng*

# 📚 Tài Liệu Dự Án DMS - An Minh Medtech

> **Hệ thống Quản lý Phân phối & Bán hàng (Delivery Management System)**  
> Dành cho Trình dược viên (TDV) và Quản lý của công ty An Minh Medtech

---

## 📋 Mục Lục

1. [Tổng quan dự án](#1-tổng-quan-dự-án)
2. [Kiến trúc hệ thống](#2-kiến-trúc-hệ-thống)
3. [Cấu trúc thư mục](#3-cấu-trúc-thư-mục)
4. [Công nghệ sử dụng](#4-công-nghệ-sử-dụng)
5. [Yêu cầu môi trường](#5-yêu-cầu-môi-trường)
6. [Cấu hình biến môi trường](#6-cấu-hình-biến-môi-trường)
7. [Cách chạy dự án](#7-cách-chạy-dự-án)
   - [Docker (Khuyến nghị)](#71-chạy-bằng-docker-khuyến-nghị)
   - [Chạy local thủ công](#72-chạy-local-thủ-công)
8. [Database & Schema](#8-database--schema)
9. [API Backend](#9-api-backend)
10. [Frontend Web App](#10-frontend-web-app)
11. [Mobile App (Android)](#11-mobile-app-android)
12. [Phân quyền & Xác thực](#12-phân-quyền--xác-thực)
13. [Cấu trúc Tổ chức (Org Chart)](#13-cấu-trúc-tổ-chức-org-chart)
14. [Cloudflare Tunnel & Nginx](#14-cloudflare-tunnel--nginx)
15. [Xử lý sự cố thường gặp](#15-xử-lý-sự-cố-thường-gặp)

---

## 1. Tổng quan dự án

DMS (Delivery Management System) là hệ thống quản lý bán hàng & phân phối toàn diện dành cho đội ngũ Trình dược viên (TDV) và cấp quản lý của An Minh Medtech.

### Các chức năng chính:
- **TDV (Sales Rep):** Quản lý lịch viếng thăm khách hàng, tạo đơn hàng, theo dõi KPI, xem khuyến mãi, chat nội bộ
- **Quản lý (Admin):** Dashboard tổng quan, quản lý khách hàng/sản phẩm/đơn hàng/lộ trình, phân quyền, báo cáo phân tích, KPI, AOP planning
- **Mobile App:** App React Native Expo cho TDV sử dụng trên điện thoại

### URL sản xuất:
- **Web App:** https://dms.ammedtech.com
- **Backend API:** https://dms.ammedtech.com/api

---

## 2. Kiến trúc hệ thống

```
Internet
    │
    ▼
Cloudflare Tunnel (dms.ammedtech.com)
    │
    ▼
┌─────────────────────────────────────────────────────────┐
│                   Docker Network (dms_network)           │
│                                                         │
│  ┌──────────────┐    ┌──────────────┐                   │
│  │  Frontend    │    │   Landing    │                   │
│  │  React SPA   │    │   Next.js    │                   │
│  │  (port 3099) │    │  (port 3000) │                   │
│  └──────┬───────┘    └──────────────┘                   │
│         │ /api proxy                                    │
│         ▼                                               │
│  ┌──────────────┐    ┌──────────────┐                   │
│  │   Backend    │───▶│  PostgreSQL  │                   │
│  │  Node.js API │    │  DB port5433 │                   │
│  │  (port 5001) │    └──────────────┘                   │
│  └──────┬───────┘                                       │
│         │                                               │
│         ▼                                               │
│  ┌──────────────┐                                       │
│  │    Redis     │                                       │
│  │   (port6379) │                                       │
│  └──────────────┘                                       │
└─────────────────────────────────────────────────────────┘

Mobile App (Android/Expo)
    │
    └──▶ https://dms.ammedtech.com/api
```

### Luồng Request:
1. User truy cập `dms.ammedtech.com` → Cloudflare Tunnel → Container `dms_frontend` (Nginx port 80)
2. React SPA load trên browser
3. React gọi API `/api/*` → Nginx proxy → Container `dms_backend` (Express port 5000)
4. Backend xử lý, truy vấn `dms_postgres` qua Prisma ORM
5. Response trả về frontend

---

## 3. Cấu trúc thư mục

```
workspace/
├── docker-compose.yml          # Production: tất cả services
├── docker-compose.dev.yml      # Development: simplified
├── cloudflare-tunnel.yml       # Config Cloudflare Tunnel
├── .env                        # Biến môi trường cho Docker Compose
├── .env.docker.example         # Template .env cho Docker
│
├── DMS/
│   ├── backend/                # Node.js + Express API
│   │   ├── server.js           # Entry point, route registration
│   │   ├── routes/             # 36 route modules (API endpoints)
│   │   ├── middleware/         # auth, adminAuth, upload, validation
│   │   ├── lib/                # prisma client, logger, cache, dataScope
│   │   ├── prisma/
│   │   │   ├── schema.prisma   # Database schema (63 models)
│   │   │   └── migrations/     # Prisma migrations
│   │   ├── utils/              # excelValidator
│   │   ├── .env                # Backend env (local dev)
│   │   ├── package.json
│   │   └── Dockerfile
│   │
│   ├── frontend/               # React Web App
│   │   ├── src/
│   │   │   ├── App.js          # Routes & providers
│   │   │   ├── pages/          # 21 user pages + 27 admin pages
│   │   │   ├── components/     # Reusable UI components
│   │   │   ├── context/        # AuthContext
│   │   │   ├── services/       # API service layer
│   │   │   ├── hooks/          # Custom React hooks
│   │   │   └── utils/          # Utilities
│   │   ├── public/
│   │   │   └── service-worker.js  # PWA support
│   │   ├── android/            # Capacitor Android project
│   │   ├── .env.production     # REACT_APP_API_URL production
│   │   ├── nginx.conf          # Nginx config cho Docker
│   │   ├── package.json
│   │   └── Dockerfile
│   │
│   ├── mobile/                 # React Native Expo App
│   │   ├── App.js
│   │   ├── src/
│   │   └── package.json
│   │
│   └── ANDROID_GUIDE.md        # Hướng dẫn build Android
│
├── home/
│   └── landing/                # Landing page (Next.js)
│
└── DMS/portal/                 # Web portal (Next.js)
```

---

## 4. Công nghệ sử dụng

### Backend
| Thành phần | Công nghệ |
|---|---|
| Runtime | Node.js ≥ 16 |
| Framework | Express.js 4.x |
| ORM | Prisma 5.x |
| Database | PostgreSQL 15 |
| Cache | Redis (ioredis) |
| Auth | JWT (jsonwebtoken) |
| Password hashing | bcryptjs |
| File upload | Multer |
| Excel | exceljs, xlsx |
| Logging | Winston |
| Validation | express-validator |
| Security | helmet, cors, express-rate-limit |

### Frontend Web
| Thành phần | Công nghệ |
|---|---|
| Framework | React 18.2 |
| Routing | React Router v6 |
| HTTP Client | Axios |
| Maps | Leaflet + React Leaflet |
| Charts | Recharts |
| Excel | xlsx |
| Mobile bridge | Capacitor 7.4 |
| Build tool | react-app-rewired |

### Mobile App
| Thành phần | Công nghệ |
|---|---|
| Framework | React Native 0.81 + Expo 54 |
| Navigation | React Navigation v7 |
| Maps | react-native-maps |
| Camera | expo-camera, expo-image-picker |
| Location | expo-location |
| Storage | AsyncStorage |

---

## 5. Yêu cầu môi trường

### Chạy bằng Docker (Khuyến nghị)
- Docker Desktop ≥ 20.x
- Docker Compose ≥ 2.x
- RAM: Tối thiểu 4GB
- Disk: Tối thiểu 5GB

### Chạy Local (Development)
- Node.js ≥ 16.0.0
- npm ≥ 8.0.0
- PostgreSQL 15
- Redis (tùy chọn)

### Build Android
- Android Studio (Hedgehog trở lên)
- JDK 17
- Android SDK API 34+

---

## 6. Cấu hình biến môi trường

### Bước 1: Copy file template
```bash
cp .env.docker.example .env
```

### File `.env` (root - dùng cho Docker Compose)
```env
# ===================================
# Database
# ===================================
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_secure_password_here    # Đổi mật khẩu này!
POSTGRES_DB=anminh_db
POSTGRES_PORT=5433

# ===================================
# Backend
# ===================================
BACKEND_PORT=5001
JWT_SECRET=change_this_to_a_very_strong_secret_minimum_32_characters_long  # BẮT BUỘC đổi!

# ===================================
# Frontend
# ===================================
FRONTEND_PORT=3099
FRONTEND_ORIGIN=https://dms.ammedtech.com     # Hoặc http://localhost:3099

# ===================================
# Cloudflare (tùy chọn nếu dùng tunnel)
# ===================================
CLOUDFLARE_TUNNEL_TOKEN=your_tunnel_token_here
```

### File `DMS/backend/.env` (Local development)
```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5433/anminh_db?schema=public
JWT_SECRET=change_this_to_a_strong_secret_minimum_32_characters_for_development_only
PORT=5000
NODE_ENV=development
FRONTEND_ORIGIN=http://localhost:3099
```

### File `DMS/frontend/.env.production` (Frontend build production)
```env
REACT_APP_API_URL=https://dms.ammedtech.com/api
```

### File `DMS/frontend/.env.development` (Frontend dev local)
```env
REACT_APP_API_URL=http://localhost:5001/api
```

> ⚠️ **Lưu ý bảo mật:**
> - `JWT_SECRET` phải dài ít nhất 32 ký tự và phải được đổi trước khi deploy production
> - Không commit file `.env` lên git (đã có trong `.gitignore`)

---

## 7. Cách chạy dự án

### 7.1 Chạy bằng Docker (Khuyến nghị)

#### Production - Toàn bộ hệ thống
```bash
# 1. Clone dự án và vào thư mục
cd workspace

# 2. Cấu hình biến môi trường
cp .env.docker.example .env
# Chỉnh sửa .env theo hướng dẫn mục 6

# 3. Build và chạy tất cả services
docker-compose up -d --build

# 4. Xem logs
docker-compose logs -f

# 5. Kiểm tra status
docker-compose ps
```

**Các services sau khi chạy:**

| Service | Container | Port | Mô tả |
|---|---|---|---|
| PostgreSQL | dms_postgres | 5433 | Database |
| Backend API | dms_backend | 5001 | Node.js API |
| Frontend | dms_frontend | 3099 | React App (Nginx) |
| Redis | dms_redis | 6379 | Cache |
| Cloudflare | dms_tunnel | - | HTTPS Tunnel |
| Landing | dms_landing | 3000 | Landing page |
| Portal | dms_webapp | 3001 | Web portal |

#### Development - Simplified
```bash
# Chỉ chạy PostgreSQL + Backend + Frontend (không có tunnel/landing)
docker-compose -f docker-compose.dev.yml up -d

# Xem logs backend
docker-compose -f docker-compose.dev.yml logs -f backend
```

#### Quản lý Database khi dùng Docker
```bash
# Chạy Prisma migrations
docker exec dms_backend npx prisma migrate deploy

# Seed dữ liệu mẫu
docker exec dms_backend node prisma/seed.js

# Mở Prisma Studio (database GUI)
docker exec -it dms_backend npx prisma studio
```

#### Dừng và xóa
```bash
# Dừng services (giữ data)
docker-compose down

# Dừng và xóa toàn bộ data
docker-compose down -v
```

---

### 7.2 Chạy Local (Thủ công)

#### Bước 1: Cài PostgreSQL
```bash
# Windows: Download installer từ https://www.postgresql.org/download/windows/
# Tạo database:
psql -U postgres -c "CREATE DATABASE anminh_db;"
```

#### Bước 2: Cài và chạy Backend
```bash
cd DMS/backend

# Cài dependencies
npm install

# Cấu hình .env
cp .env.example .env
# Sửa DATABASE_URL, JWT_SECRET trong .env

# Generate Prisma client
npx prisma generate

# Chạy migrations
npx prisma migrate dev

# (Tùy chọn) Seed dữ liệu mẫu
node prisma/seed-realistic-products.js
node prisma/seed-settings.js

# Tạo tài khoản admin đầu tiên
node create_admin.js

# Khởi động server
node server.js
# Backend chạy tại: http://localhost:5000
```

#### Bước 3: Cài và chạy Frontend
```bash
cd DMS/frontend

# Cài dependencies
npm install

# Cấu hình env (development)
# File .env.development đã có sẵn, kiểm tra REACT_APP_API_URL

# Khởi động (chạy lệnh này trong terminal riêng)
npm start
# Frontend chạy tại: http://localhost:3000
```

#### Bước 4: (Tùy chọn) Chạy Mobile Expo
```bash
cd DMS/mobile

# Cài dependencies
npm install

# Khởi động Expo
npm start
# Quét QR code bằng ứng dụng Expo Go trên điện thoại
```

---

## 8. Database & Schema

### Kết nối
- **Driver:** PostgreSQL 15
- **ORM:** Prisma 5.x
- **Connection string:** `postgresql://user:pass@host:5433/anminh_db`
- **Prisma client:** `DMS/backend/lib/prisma.js`

### Các Model chính (63 models tổng)

#### Org Structure
| Model | Mô tả |
|---|---|
| `User` | Tài khoản người dùng (TDV, ASM, RSM, Admin) |
| `Region` | Vùng kinh doanh |
| `BusinessUnit` | Đơn vị kinh doanh |
| `Territory` | Khu vực/Địa bàn |

#### Master Data
| Model | Mô tả |
|---|---|
| `Pharmacy` | Khách hàng (nhà thuốc, phòng khám) |
| `Product` | Sản phẩm/Thuốc |
| `Category` | Danh mục sản phẩm |
| `Promotion` | Chương trình khuyến mãi |

#### Operations
| Model | Mô tả |
|---|---|
| `Order` | Đơn hàng |
| `OrderItem` | Chi tiết đơn hàng |
| `Route` | Lộ trình TDV |
| `VisitPlan` | Kế hoạch viếng thăm |
| `Visit` | Lịch sử viếng thăm thực tế |

#### Business Logic
| Model | Mô tả |
|---|---|
| `KpiTarget` | Mục tiêu KPI |
| `KpiResult` | Kết quả KPI |
| `LoyaltyPoint` | Điểm thưởng khách hàng |
| `Message` | Tin nhắn nội bộ |
| `ApprovalRequest` | Yêu cầu phê duyệt |

#### Inventory
| Model | Mô tả |
|---|---|
| `Warehouse` | Kho hàng |
| `InventoryItem` | Tồn kho |
| `ProductBatch` | Lô sản phẩm |

### Quản lý Schema với Prisma
```bash
# Xem trạng thái migrations
npx prisma migrate status

# Tạo migration mới sau khi sửa schema.prisma
npx prisma migrate dev --name ten_migration

# Deploy migrations lên production
npx prisma migrate deploy

# Reset database (xóa toàn bộ data!)
npx prisma migrate reset

# Mở Prisma Studio (GUI quản lý DB)
npx prisma studio
```

---

## 9. API Backend

**Base URL:** `http://localhost:5001/api` (local) hoặc `https://dms.ammedtech.com/api` (production)

**Xác thực:** Tất cả endpoints (trừ `/auth/login`) yêu cầu header:
```
x-auth-token: <JWT_TOKEN>
```

**Rate Limit:** 200 requests / 15 phút / IP

### Danh sách API Endpoints

#### Authentication
| Method | Endpoint | Mô tả |
|---|---|---|
| POST | `/api/auth/login` | Đăng nhập, nhận JWT token |
| POST | `/api/auth/logout` | Đăng xuất |
| GET | `/api/auth/me` | Thông tin user hiện tại |

#### Quản lý Người dùng
| Prefix | Mô tả |
|---|---|
| `/api/users` | CRUD users, phân quyền |
| `/api/permissions` | Quản lý quyền hạn |
| `/api/role-hierarchy` | Phân cấp vai trò |
| `/api/reporting-line` | Cấu trúc báo cáo |

#### Khách hàng & Khu vực
| Prefix | Mô tả |
|---|---|
| `/api/pharmacies` | Quản lý khách hàng (nhà thuốc) |
| `/api/regions` | Vùng kinh doanh |
| `/api/business-units` | Đơn vị kinh doanh |
| `/api/territories` | Khu vực địa bàn |
| `/api/customer-assignments` | Phân công khách hàng cho TDV |
| `/api/customer-segments` | Phân khúc khách hàng |

#### Sản phẩm & Đơn hàng
| Prefix | Mô tả |
|---|---|
| `/api/products` | Danh mục sản phẩm |
| `/api/orders` | Tạo & quản lý đơn hàng |
| `/api/promotions` | Chương trình khuyến mãi |
| `/api/loyalty` | Tích điểm thưởng |
| `/api/inventory` | Quản lý kho hàng |

#### Lộ trình & Kế hoạch
| Prefix | Mô tả |
|---|---|
| `/api/routes` | Lộ trình TDV |
| `/api/route-management` | Quản lý lộ trình nâng cao |
| `/api/visit-plans` | Kế hoạch viếng thăm |
| `/api/stations` | Trạm/điểm dừng |

#### Business Intelligence
| Prefix | Mô tả |
|---|---|
| `/api/kpi` | KPI targets & results |
| `/api/territory-kpi` | KPI theo khu vực |
| `/api/revenue` | Doanh thu |
| `/api/analytics` | Phân tích dữ liệu |
| `/api/reports` | Báo cáo tổng hợp |

#### Cộng tác & Hệ thống
| Prefix | Mô tả |
|---|---|
| `/api/messages` | Tin nhắn nội bộ |
| `/api/approvals` | Phê duyệt đơn hàng/yêu cầu |
| `/api/trade-activities` | Hoạt động thương mại |
| `/api/assignment-rules` | Quy tắc phân công |
| `/api/org-structure` | Sơ đồ tổ chức |
| `/api/settings` | Cài đặt hệ thống |
| `/api/system` | Health check, thông tin hệ thống |
| `/api/upload` | Upload file/ảnh |
| `/api/excel` | Import/Export Excel template |

### Kiểm tra API hoạt động
```bash
# Health check
curl http://localhost:5001/api

# Response mong đợi:
# {"message":"An Minh Business System API","version":"1.0.0"}
```

---

## 10. Frontend Web App

**URL local:** `http://localhost:3099`  
**URL production:** `https://dms.ammedtech.com`

### Giao diện TDV (Sales Rep)

| Route | Trang | Mô tả |
|---|---|---|
| `/` | Onboarding | Màn hình giới thiệu |
| `/login` | Login | Đăng nhập |
| `/home` | Home | Dashboard TDV |
| `/map` | Map | Bản đồ khách hàng (Leaflet) |
| `/customers` | Customers | Danh sách khách hàng |
| `/customers/create` | CreatePharmacy | Thêm khách hàng mới |
| `/customers/edit/:id` | EditCustomer | Sửa thông tin khách hàng |
| `/station/:id` | StationDetail | Chi tiết điểm viếng thăm |
| `/visit` | Visit | Ghi nhận viếng thăm |
| `/create-order` | CreateOrder | Tạo đơn hàng |
| `/order-summary` | OrderSummary | Tóm tắt đơn hàng |
| `/order-invoice` | OrderInvoice | Hóa đơn |
| `/kpi` | KPI | Theo dõi KPI cá nhân |
| `/promotions` | Promotions | Xem khuyến mãi |
| `/products` | ProductCatalog | Danh mục sản phẩm |
| `/analytics` | AnalyticsDashboard | Phân tích dữ liệu |
| `/reports` | Reports | Báo cáo |
| `/chat` | Chat | Tin nhắn nội bộ |
| `/profile` | Profile | Hồ sơ cá nhân |
| `/settings` | Settings | Cài đặt |

### Giao diện Admin

Truy cập tại: `/Anminh/admin`

| Route | Trang | Mô tả |
|---|---|---|
| `/Anminh/admin/login` | AdminLogin | Đăng nhập Admin |
| `/Anminh/admin/dashboard` | AdminDashboard | Tổng quan hệ thống |
| `/Anminh/admin/customers` | AdminCustomers | Quản lý khách hàng |
| `/Anminh/admin/routes` | AdminRoutes | Quản lý lộ trình |
| `/Anminh/admin/map` | AdminMap | Bản đồ toàn hệ thống |
| `/Anminh/admin/orders` | AdminOrders | Quản lý đơn hàng |
| `/Anminh/admin/products` | AdminProducts | Quản lý sản phẩm |
| `/Anminh/admin/categories` | AdminCategories | Quản lý danh mục |
| `/Anminh/admin/users` | AdminUsers | Quản lý người dùng |
| `/Anminh/admin/inventory` | AdminInventory | Quản lý kho hàng |
| `/Anminh/admin/kpi` | AdminKPI | Quản lý KPI |
| `/Anminh/admin/promotions` | AdminPromotions | Quản lý khuyến mãi |
| `/Anminh/admin/loyalty` | AdminLoyalty | Chương trình tích điểm |
| `/Anminh/admin/segments` | AdminCustomerSegments | Phân khúc khách hàng |
| `/Anminh/admin/trade` | AdminTradeActivities | Hoạt động TM |
| `/Anminh/admin/approvals` | AdminApprovals | Duyệt yêu cầu |
| `/Anminh/admin/biz-review` | BizReview | Business Review |
| `/Anminh/admin/org-structure` | OrgStructure | Sơ đồ tổ chức |
| `/Anminh/admin/aop` | AdminAOP | AOP Planning |
| `/Anminh/admin/reports` | AdminReports | Báo cáo nâng cao |
| `/Anminh/admin/settings` | AdminSettings | Cài đặt hệ thống |

---

## 11. Mobile App (Android)

### Cách 1: Dùng Expo Go (Development)
```bash
cd DMS/mobile
npm install
npm start
# Quét QR code bằng Expo Go app trên điện thoại
```

### Cách 2: Build APK bằng Capacitor (React Frontend)

Build APK từ thư mục `DMS/frontend` (khuyến nghị cho production):

```bash
cd DMS/frontend

# Bước 1: Cấu hình API URL
# Sửa .env.production:
# REACT_APP_API_URL=https://dms.ammedtech.com/api

# Bước 2: Build React
npm run build

# Bước 3: Sync vào Android project
npx cap sync android

# Bước 4: Mở Android Studio
npx cap open android
# → Nhấn Run (▶) trong Android Studio để cài lên điện thoại
```

### Cấu hình khi dùng server local (test)
```bash
# Sửa .env hoặc .env.development:
REACT_APP_API_URL=http://192.168.x.x:5001/api
# (IP máy tính cùng mạng Wifi)
```

Nếu dùng HTTP (không phải HTTPS), cần thêm vào `android/app/src/main/AndroidManifest.xml`:
```xml
<application
    android:usesCleartextTraffic="true"
    ...>
```

---

## 12. Phân quyền & Xác thực

### Cơ chế Authentication
- **Loại:** JWT (JSON Web Token)
- **Header:** `x-auth-token: <token>`
- **Token expiry:** Được cấu hình trong backend
- **Middleware:** `DMS/backend/middleware/auth.js`

### Các vai trò (Roles)
```
admin      - Quản trị hệ thống (toàn quyền)
manager    - Quản lý cấp vùng/khu vực (RSM/ASM)
user       - Trình dược viên TDV (quyền cơ bản)
```

### Cấu trúc phân cấp tổ chức
```
Admin
  └── RSM (Regional Sales Manager) - Quản lý vùng
        └── TSM/ASM (Area Sales Manager) - Quản lý khu vực
              └── TDV (Trình dược viên) - Sales Rep
```

### Tạo tài khoản Admin đầu tiên
```bash
# Khi chạy local
cd DMS/backend
node create_admin.js

# Khi dùng Docker
docker exec dms_backend node create_admin.js
```

---

## 13. Cấu trúc Tổ chức (Org Chart)

```
Region (Vùng)
  └── BusinessUnit (Đơn vị kinh doanh)
        └── Territory (Khu vực/Địa bàn)
              └── Pharmacy/Customer (Khách hàng)
                    └── CustomerAssignment → User (TDV phụ trách)
```

**Ví dụ:**
- Region: Miền Nam
- BusinessUnit: BU Hồ Chí Minh
- Territory: Quận 1, Quận 3, Bình Thạnh
- Khách hàng: Nhà thuốc ABC, Phòng khám XYZ

---

## 14. Cloudflare Tunnel & Nginx

### Cloudflare Tunnel
Tunnel ID: `ebe58fd0-0808-4d20-849d-2656840fdf9b`

File config: `cloudflare-tunnel.yml`
```yaml
tunnel: ebe58fd0-...
credentials-file: /etc/cloudflared/creds/tunnel.json
ingress:
  - hostname: dms.ammedtech.com
    service: http://dms_frontend:80
  - service: http_status:404
```

**Yêu cầu để Cloudflare Tunnel hoạt động:**
1. Có file `tunnel-creds.json` (credentials từ Cloudflare dashboard)
2. DNS record trỏ tới tunnel (cấu hình trên Cloudflare)

**Lấy tunnel credentials:**
```bash
# Cài cloudflared
# Login và tạo tunnel
cloudflared tunnel login
cloudflared tunnel create dms-tunnel
# Copy file credentials vào project root: tunnel-creds.json
```

### Nginx (Frontend Container)
File config: `DMS/frontend/nginx.conf`

Chức năng chính:
- Serve React SPA trên port 80
- Proxy `/api/*` → `http://backend:5000`
- Gzip compression cho tĩnh
- Cache static files 1 năm
- SPA fallback: `try_files $uri /index.html`

---

## 15. Xử lý sự cố thường gặp

### ❌ Backend không kết nối được Database
```bash
# Kiểm tra container postgres
docker-compose ps postgres

# Xem logs postgres
docker-compose logs postgres

# Test kết nối
docker exec dms_backend node test-db-connection.js

# Giải pháp: Đảm bảo DATABASE_URL đúng format
# postgresql://user:pass@postgres:5432/anminh_db (trong Docker dùng tên service)
# postgresql://user:pass@localhost:5433/anminh_db (local)
```

### ❌ HTTPS Redirect lỗi khi test local
**Nguyên nhân:** `NODE_ENV=production` bật redirect HTTPS

**Giải pháp:** Dùng `docker-compose.dev.yml` hoặc sửa trong `docker-compose.yml`:
```yaml
environment:
  NODE_ENV: development  # Thay production → development để test local
```

### ❌ Frontend không gọi được API
```bash
# Kiểm tra REACT_APP_API_URL trong .env
# Với Docker: REACT_APP_API_URL=/api (Nginx proxy)
# Với local dev: REACT_APP_API_URL=http://localhost:5000/api

# Kiểm tra CORS - backend phải accept origin của frontend
# Sửa trong server.js hoặc FRONTEND_ORIGIN env var
```

### ❌ JWT_SECRET lỗi khi khởi động backend
```
CRITICAL: JWT_SECRET environment variable is not set!
```
**Giải pháp:** Đảm bảo file `.env` có `JWT_SECRET` dài ≥ 32 ký tự

### ❌ Prisma migration lỗi
```bash
# Reset Prisma client cache
npx prisma generate

# Nếu schema conflict
npx prisma migrate reset  # ⚠️ Xóa toàn bộ data!

# Xem trạng thái migration
npx prisma migrate status
```

### ❌ Build Android lỗi Gradle
```bash
# Xóa cache Gradle
cd DMS/frontend/android
./gradlew clean

# Sync lại
cd DMS/frontend
npx cap sync android
```

### ❌ Rate limit (429 Too Many Requests)
Backend giới hạn 200 request/15 phút/IP. Trong môi trường dev có thể tạm thời tăng lên trong `server.js`:
```javascript
const limiter = rateLimit({
  max: 1000, // Tăng cho dev
  ...
});
```

---

## 📞 Liên hệ & Tài liệu bổ sung

- **Hướng dẫn Android:** `DMS/ANDROID_GUIDE.md`
- **Kế hoạch nâng cấp ERP:** `.agent/artifacts/DMS_UPGRADE_PLAN.md`
- **Báo cáo kết nối DB:** `DATABASE_CONNECTION_REPORT.md`
- **Repository:** https://github.com/hailp1/AnMinh

---

*Tài liệu được tạo tự động - Cập nhật lần cuối: 09/2026*

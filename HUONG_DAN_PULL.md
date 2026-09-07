# 📥 HƯỚNG DẪN PULL & DEPLOY HỆ THỐNG DMS AN MINH

**Repository:** https://github.com/hailp1/AnMinh  
**Branch chính:** `main`  
**Cập nhật lần cuối:** 09/2026

---

## 📋 MỤC LỤC

1. [Yêu cầu hệ thống](#1-yêu-cầu-hệ-thống)
2. [Pull lần đầu (Clone)](#2-pull-lần-đầu-clone)
3. [Cấu hình môi trường](#3-cấu-hình-môi-trường)
4. [Chạy hệ thống](#4-chạy-hệ-thống)
5. [Pull cập nhật mới (Đã có repo)](#5-pull-cập-nhật-mới-đã-có-repo)
6. [Xử lý lỗi thường gặp khi Pull/Push](#6-xử-lý-lỗi-thường-gặp-khi-pullpush)
7. [Push code lên GitHub](#7-push-code-lên-github)
8. [Quy trình làm việc hàng ngày](#8-quy-trình-làm-việc-hàng-ngày)

---

## 1. YÊU CẦU HỆ THỐNG

### Bắt buộc
| Phần mềm | Phiên bản tối thiểu | Download |
|---|---|---|
| **Git** | 2.x | https://git-scm.com/download/win |
| **Docker Desktop** | 4.x | https://www.docker.com/products/docker-desktop |
| **Node.js** | 16+ (nếu chạy local) | https://nodejs.org |

### Kiểm tra đã cài chưa
Mở **PowerShell** hoặc **CMD**, chạy:
```powershell
git --version
docker --version
node --version
```

Kết quả mong đợi:
```
git version 2.x.x
Docker version 29.x.x
v20.x.x
```

---

## 2. PULL LẦN ĐẦU (CLONE)

### Bước 1 — Tạo Personal Access Token (nếu repo private)

1. Đăng nhập **GitHub** bằng account `hailp1`
2. Vào: https://github.com/settings/tokens/new
3. Điền:
   - **Note:** `AM_DMS`
   - **Expiration:** 90 days
   - **Scopes:** ✅ tick `repo`
4. Click **Generate token** → **Copy token ngay** (chỉ hiện 1 lần)

### Bước 2 — Clone repository

Mở **PowerShell** với quyền Administrator, chạy:

```powershell
# Tạo thư mục và clone (thay TOKEN bằng token vừa copy)
git clone https://hailp1:TOKEN@github.com/hailp1/AnMinh.git D:\AM_DMS
```

**Ví dụ thực tế:**
```powershell
git clone https://hailp1:<YOUR_GITHUB_TOKEN>@github.com/hailp1/AnMinh.git D:\AM_DMS
```

### Bước 3 — Xác nhận clone thành công

```powershell
# Vào thư mục
Set-Location D:\AM_DMS

# Kiểm tra
git log --oneline -5
```

Kết quả mong đợi (thấy các commit mới nhất):
```
726c1b5 (HEAD -> main) feat: update routes - excelImport, routeManagement...
a8b8935 docs: add full system documentation and analysis report
57c84e6 chore: update all scripts - fix paths, passwords, container names
6d61267 fix: remove hardcoded localhost:5001 URLs, add StationDetail page
15cc0f1 fix: backend HTTPS redirect, trust proxy, rate limit; nginx no-cache
```

---

## 3. CẤU HÌNH MÔI TRƯỜNG

### Bước 1 — Tạo file .env

```powershell
# Copy file mẫu
Copy-Item D:\AM_DMS\.env.docker.example D:\AM_DMS\.env
```

Mở file `.env` bằng Notepad và chỉnh sửa:

```env
# ===================================
# DATABASE
# ===================================
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres          # ⚠️ Đổi password trong production!
POSTGRES_DB=anminh_db

# ===================================
# SECURITY
# ===================================
JWT_SECRET=your_strong_secret_minimum_32_characters_here   # ⚠️ BẮT BUỘC đổi!

# ===================================
# APP
# ===================================
NODE_ENV=production
FRONTEND_ORIGIN=https://dms.ammedtech.com

# ===================================
# CLOUDFLARE (nếu cần public ra internet)
# ===================================
CLOUDFLARE_TUNNEL_TOKEN=your_tunnel_token_here
```

### Bước 2 — Kiểm tra file tunnel credentials

```powershell
# File này cần có để Cloudflare Tunnel hoạt động
Test-Path D:\AM_DMS\tunnel-creds.json
```

Nếu kết quả là `False` → Liên hệ admin để lấy file `tunnel-creds.json`.

---

## 4. CHẠY HỆ THỐNG

### Cách nhanh — Double-click script

```
📁 D:\AM_DMS\scripts\
    👉 START_LOCAL.bat       ← Double-click để chạy
    👉 STOP_LOCAL.bat        ← Double-click để dừng
    👉 PUBLISH_PRODUCTION.bat ← Build + deploy production
```

### Cách thủ công — PowerShell

```powershell
# Vào thư mục project
Set-Location D:\AM_DMS

# Khởi động toàn bộ hệ thống
docker-compose up -d

# Xem trạng thái
docker-compose ps

# Xem logs realtime
docker-compose logs -f backend
```

### Đợi hệ thống khởi động (~30-60 giây)

```powershell
# Kiểm tra tất cả đang healthy
docker ps --format "table {{.Names}}\t{{.Status}}"
```

Kết quả mong đợi:
```
NAMES               STATUS
dms_frontend        Up X minutes (healthy)
dms_backend         Up X minutes (healthy)
dms_postgres        Up X minutes (healthy)
dms_redis           Up X minutes (healthy)
dms_tunnel          Up X minutes
dms_landing         Up X minutes
dms_webapp          Up X minutes
```

### Truy cập hệ thống

| URL | Mô tả |
|---|---|
| http://localhost:3099 | DMS Frontend (TDV) |
| http://localhost:3099/Anminh/admin | Admin Panel |
| http://localhost:5001/api | Backend API |
| https://dms.ammedtech.com | Production (internet) |

### Tài khoản mặc định

| Role | Mã NV | Password |
|---|---|---|
| Admin | `ADMIN` | `Admin@123` |
| Manager | `SS001` | `Admin@123` |
| TDV | `TDV001` → `TDV030` | `123456` |
| Driver | `TX001` → `TX003` | `123456` |

---

## 5. PULL CẬP NHẬT MỚI (ĐÃ CÓ REPO)

Khi có code mới trên GitHub, làm theo thứ tự sau:

### Bước 1 — Pull code mới

```powershell
Set-Location D:\AM_DMS

# Xem có gì mới không
git fetch origin
git log --oneline HEAD..origin/main

# Pull về
git -c credential.helper= -c http.proxy= pull "https://hailp1:<YOUR_GITHUB_TOKEN>@github.com/hailp1/AnMinh.git" main
```

### Bước 2 — Kiểm tra thay đổi gì

```powershell
# Xem danh sách file đã thay đổi so với commit trước
git diff HEAD~1 --name-only
```

### Bước 3 — Rebuild nếu có thay đổi code

**Nếu thay đổi Backend (`DMS/backend/`):**
```powershell
docker-compose build backend
docker-compose up -d --no-deps backend
```

**Nếu thay đổi Frontend (`DMS/frontend/`):**
```powershell
docker-compose build frontend
docker-compose up -d --no-deps frontend
```

**Nếu thay đổi cả hai hoặc không chắc:**
```powershell
# Rebuild tất cả (mất ~5-10 phút)
docker-compose build
docker-compose up -d
```

**Nếu chỉ thay đổi scripts/config (không cần rebuild):**
```powershell
# Chỉ restart service liên quan
docker-compose restart backend
```

### Bước 4 — Kiểm tra sau update

```powershell
# Xem logs có lỗi không
docker-compose logs --tail 20 backend

# Test API
Invoke-WebRequest -Uri "http://localhost:3099/api" -UseBasicParsing | Select-Object StatusCode
# Mong đợi: StatusCode = 200
```

---

## 6. XỬ LÝ LỖI THƯỜNG GẶP KHI PULL/PUSH

### ❌ Lỗi: "Permission to hailp1/AnMinh.git denied to Sacvui"

**Nguyên nhân:** Git đang dùng credentials của account khác.

**Fix:**
```powershell
# Xóa credentials cũ
cmdkey /delete:LegacyGeneric:target=git:https://github.com
Set-Content "$env:USERPROFILE\.git-credentials" "https://hailp1:TOKEN@github.com"

# Pull/Push với token trực tiếp
git -c credential.helper= -c http.proxy= pull "https://hailp1:TOKEN@github.com/hailp1/AnMinh.git" main
```

---

### ❌ Lỗi: "Couldn't connect to server" hoặc timeout

**Nguyên nhân:** Docker proxy đang chặn kết nối GitHub.

**Fix:**
```powershell
# Tắt proxy và thử lại
git -c credential.helper= -c http.proxy= pull "https://hailp1:TOKEN@github.com/hailp1/AnMinh.git" main
```

---

### ❌ Lỗi: "Your local changes would be overwritten by merge"

**Nguyên nhân:** Bạn có thay đổi local chưa commit.

**Fix (giữ thay đổi local):**
```powershell
git stash          # Cất tạm thay đổi
git pull           # Pull code mới
git stash pop      # Lấy lại thay đổi
```

**Fix (bỏ thay đổi local, lấy code mới):**
```powershell
git reset --hard HEAD
git pull
```

---

### ❌ Lỗi: "CONFLICT" sau khi pull

**Nguyên nhân:** Cùng file bị sửa ở cả local và remote.

**Fix:**
```powershell
# Xem file bị conflict
git status

# Mở file, tìm và sửa đoạn có:
# <<<<<<< HEAD
# ... code local ...
# =======
# ... code remote ...
# >>>>>>> origin/main

# Sau khi sửa xong
git add .
git commit -m "merge: resolve conflicts"
```

---

### ❌ Lỗi: "fatal: not a git repository"

**Nguyên nhân:** Chưa vào đúng thư mục.

**Fix:**
```powershell
# Đảm bảo đang ở đúng thư mục
Set-Location D:\AM_DMS
git status
```

---

### ❌ Backend "unhealthy" sau khi pull và restart

```powershell
# Xem log lỗi
docker logs dms_backend --tail 30

# Thường gặp: thiếu biến môi trường
# Kiểm tra file .env
Get-Content D:\AM_DMS\.env
```

---

## 7. PUSH CODE LÊN GITHUB

### Quy trình chuẩn

```powershell
Set-Location D:\AM_DMS

# 1. Kiểm tra thay đổi
git status

# 2. Stage file (chọn file cụ thể)
git add DMS/backend/server.js
git add DMS/frontend/src/pages/Home.js
# Hoặc stage tất cả
git add .

# 3. Commit với message rõ ràng
git commit -m "fix: mô tả ngắn gọn thay đổi"

# 4. Push lên GitHub
git -c credential.helper= -c http.proxy= push "https://hailp1:<YOUR_GITHUB_TOKEN>@github.com/hailp1/AnMinh.git" main
```

### Quy ước đặt tên commit message

| Prefix | Dùng khi |
|---|---|
| `fix:` | Sửa bug |
| `feat:` | Thêm tính năng mới |
| `chore:` | Cập nhật config, script, dependencies |
| `docs:` | Cập nhật tài liệu |
| `refactor:` | Tái cấu trúc code |
| `hotfix:` | Sửa lỗi khẩn cấp trên production |

**Ví dụ:**
```
fix: sửa lỗi login không redirect đúng role
feat: thêm trang báo cáo doanh số theo quý
chore: cập nhật docker-compose thêm health check
hotfix: sửa lỗi backend crash khi query rỗng
```

### Các file KHÔNG nên push (đã có trong .gitignore)

```
.env                    ← Chứa secrets
tunnel-creds.json       ← Credentials Cloudflare
node_modules/           ← Dependencies (quá nặng)
DMS/frontend/build/     ← Build output
backups/                ← Database backups
uploads/                ← File uploads của users
*.log                   ← Log files
```

---

## 8. QUY TRÌNH LÀM VIỆC HÀNG NGÀY

### Sáng — Bắt đầu làm việc

```powershell
Set-Location D:\AM_DMS

# 1. Pull code mới nhất
git -c credential.helper= -c http.proxy= pull "https://hailp1:<YOUR_GITHUB_TOKEN>@github.com/hailp1/AnMinh.git" main

# 2. Khởi động hệ thống (nếu chưa chạy)
docker-compose up -d

# 3. Kiểm tra hệ thống OK
docker ps --format "table {{.Names}}\t{{.Status}}"
```

### Trong ngày — Sau khi sửa code

```powershell
# Nếu sửa backend — restart nhanh (không cần rebuild vì có volume mount)
docker restart dms_backend

# Nếu sửa frontend — cần rebuild
docker-compose build frontend
docker-compose up -d --no-deps frontend
```

### Tối — Kết thúc làm việc

```powershell
# Push code lên GitHub
git add .
git commit -m "feat/fix/chore: mô tả thay đổi hôm nay"
git -c credential.helper= -c http.proxy= push "https://hailp1:<YOUR_GITHUB_TOKEN>@github.com/hailp1/AnMinh.git" main

# Backup database (tùy chọn)
scripts\admin_tools\backup_database.bat
```

---

## 📌 QUICK REFERENCE — LỆNH HAY DÙNG

```powershell
# ── GIT ────────────────────────────────────────────────────
# Pull code mới
git -c credential.helper= -c http.proxy= pull "https://hailp1:<YOUR_GITHUB_TOKEN>@github.com/hailp1/AnMinh.git" main

# Push code lên
git -c credential.helper= -c http.proxy= push "https://hailp1:<YOUR_GITHUB_TOKEN>@github.com/hailp1/AnMinh.git" main

# Xem thay đổi
git status
git log --oneline -10
git diff

# ── DOCKER ─────────────────────────────────────────────────
# Khởi động tất cả
docker-compose up -d

# Dừng tất cả
docker-compose down

# Rebuild và restart 1 service
docker-compose build backend && docker-compose up -d --no-deps backend

# Xem logs
docker logs dms_backend --tail 50
docker logs dms_frontend --tail 20

# Xem trạng thái
docker ps
docker-compose ps

# ── DATABASE ───────────────────────────────────────────────
# Backup database
docker exec dms_postgres pg_dump -U postgres anminh_db > D:\AM_DMS\backups\backup.sql

# Prisma Studio (GUI database)
docker exec -it dms_backend npx prisma studio

# Reset passwords (nếu quên)
docker exec dms_backend node create_admin.js
```

---

> ⚠️ **Lưu ý bảo mật:** Token `<YOUR_GITHUB_TOKEN>` sẽ hết hạn sau 90 ngày.  
> Khi hết hạn, tạo token mới tại https://github.com/settings/tokens và cập nhật vào các lệnh trên.

---

*Tài liệu này được cập nhật cùng với mỗi lần deploy — 09/2026*

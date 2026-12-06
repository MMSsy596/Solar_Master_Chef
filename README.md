# Solar Master Chef

Hệ thống wiki ẩm thực và trợ lý nấu ăn tiếng Việt thông minh (Vietnamese Cooking Assistant & Recipe Wiki).
Dự án được xây dựng với kiến trúc **Full-Stack đa môi trường** trên nền **React 19, TypeScript, Vite** (Frontend PWA) kết hợp **Hono, SQLite (`node:sqlite`) / Cloudflare Workers + D1** (Backend API & Cổng Quản trị Xuất bản), tuân thủ nguyên tắc an toàn dữ liệu fail-closed, tính toán tất định (deterministic) và lưu trữ phiên người dùng cục bộ qua IndexedDB.

[![CI](https://github.com/MMSsy596/Solar_Master_Chef/actions/workflows/ci.yml/badge.svg)](https://github.com/MMSsy596/Solar_Master_Chef/actions/workflows/ci.yml)

## Current product status / Trạng thái sản phẩm

The public recipe catalog currently has **0 approved recipes** in the checked-in publication manifest. The architecture and inventory features can be explored locally; recipe recommendation and cooking workflows require recipes approved by the editorial owner. This is a deliberate fail-closed boundary, not a complete public recipe service.

## Giao diện minh họa (UI Preview)

| Trợ lý Nấu ăn (`/`) | Thực đơn & Kho nguyên liệu (`/menu`) |
| --- | --- |
| ![Trợ lý Nấu ăn](docs/screenshots/home.png) | ![Thực đơn và Kho nguyên liệu](docs/screenshots/menu.png) |

## Kiến trúc & Các luồng chức năng đã hoàn thiện

1. **Tầng Backend Hono Đa Môi trường (`server/` — ADR-011):**
   - Chạy đồng nhất trên cả **Node.js >= 22** (`@hono/node-server` + `node:sqlite` WAL/transaction nguyên tử) và **Cloudflare Workers + D1** (`wrangler.jsonc`).
   - **Public Read API (`/api/v1/catalog`, `/api/v1/recipes`, `/api/v1/ingredients`, `/api/v1/sources`, `/api/v1/health`):** Chỉ trả về các nguyên liệu công khai và công thức đã được phê duyệt xuất bản có mã băm `sha256RecipeDigest` nguyên vẹn. Khi chưa duyệt món nào (`approvedCount = 0`), API trả trạng thái safe-empty (`0` món ăn).
   - **Protected Editorial & Publication API (`/api/v1/admin/*`):** Bảo vệ fail-closed bằng khóa `SMC_ADMIN_TOKEN` (tối thiểu 16 ký tự, so sánh thời gian hằng `timingSafeEqual`). Kiểm định đầy đủ 4 cổng an toàn thực phẩm, bản quyền nguồn và phê duyệt của Chủ dự án trước khi nâng cấp món ăn sang `published`.

2. **Giao diện Quản trị Xuất bản (`/quan-tri` — Editorial Publication Studio):**
   - Cho phép Chủ dự án kiểm tra kho 24 công thức ứng viên sạch, gắn bổ sung nguồn tham chiếu (`Source`), tích xác nhận danh mục an toàn thực phẩm / bản quyền, duyệt bật công thức lên hệ thống Public tức thì hoặc thu hồi (`revoke`) khi cần rà soát lại, cũng như kết xuất tệp `publication-manifest.json` chuẩn.

3. **Hành trình Người dùng Đầu-Cuối trên Frontend (`src/`):**
   - **Quản lý Kho & Thực đơn (`/menu`):** Nhập lô nguyên liệu tồn kho (`known` / `unknown`, hạn dùng, độ an toàn), chọn nhiều món ăn, tính tỷ lệ khẩu phần, phân bổ kho tất định (bất biến dữ liệu gốc) và sao lưu/khôi phục JSON có kiểm tra preflight.
   - **Gợi ý Món ăn & Trợ lý Bếp (`/goi-y`, `/`):** Đề xuất món dựa trên nguyên liệu sẵn có, lọc bữa ăn và bảo vệ an toàn dị ứng.
   - **Mua sắm, Chia sẻ Nhóm & Lịch nấu DAG (`/mua-sam`):** Hai danh sách nguyên liệu theo món và tổng lượng cần mua theo gói, chia sẻ link mua sắm nhóm và lịch nấu tuần tự theo đồ thị có hướng (DAG).
   - **Từ điển Món ăn & Nguyên liệu (`/tu-dien`):** Tra cứu công thức đã duyệt kèm minh họa SVG, icon nguyên liệu chuẩn hóa và thông tin nguồn gốc trung thực (không tự suy diễn công dụng y học hay kcal chưa đo).
   - **PWA Ngoại tuyến & SEO An toàn (`public/sw.js`, `src/seo/`):** Đóng dấu bundle app-shell tất định, chính sách cache fail-closed hỗ trợ cả root và subpath, sinh `robots.txt` / `sitemap.xml` / Schema.org `Recipe` JSON-LD khớp dữ liệu thực tế đã duyệt.

## Vận hành & Phát triển (Operations & Development)

Yêu cầu **Node.js >= 22** và `npm`:

```bash
# 1. Cài đặt dependencies
npm ci

# 2. Kiểm tra chất lượng mã nguồn và bộ kiểm thử tự động
npm run typecheck
npm run lint
npm test -- --run

# 3. Đóng gói bản production (bao gồm kiểm toán chống rò rỉ dữ liệu dist)
npm run build

# 4. Chạy máy chủ Full-Stack (phục vụ cả Hono API + SQLite + giao diện SPA tại cổng 8787)
# Đặt SMC_ADMIN_TOKEN (>= 16 ký tự) nếu muốn mở khóa cổng quản trị /quan-tri
SMC_ADMIN_TOKEN="thay-bang-chuoi-bi-mat-toi-thieu-16-ky-tu" npm start

# 5. Chạy kiểm thử trình duyệt thật Playwright E2E (Desktop 1280px & Mobile 360px)
npm run test:e2e

# 6. Đồng bộ các công thức đã duyệt từ SQLite ra content/publication-manifest.json (tùy chọn)
npm run sync:manifest
```


### Windows PowerShell — local full-stack quick start

```powershell
npm ci
npm run build
npm start
```

Open http://127.0.0.1:8787 in your browser. Try ingredient inventory and inspect http://127.0.0.1:8787/api/v1/health. To explore the owner-only editorial studio, first configure a private, randomly generated admin token in the current shell:

```powershell
$env:SMC_ADMIN_TOKEN = [guid]::NewGuid().ToString("N") + [guid]::NewGuid().ToString("N")
npm start
```

Open http://127.0.0.1:8787/quan-tri and enter your local token. Do not commit it or expose the editorial server publicly. See [publication readiness](docs/qa/PUBLICATION_READINESS.md) before approving content.

For browser tests, install Chromium first: `npx playwright install chromium` (Linux CI: `npx playwright install --with-deps chromium`). The E2E suite exercises isolated test data, not owner-approved production content.

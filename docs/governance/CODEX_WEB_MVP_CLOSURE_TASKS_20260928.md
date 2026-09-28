# Codex — WEB-MVP-CLOSURE code packet

Stage: `WEB-MVP-CLOSURE-20260928`  
Baseline bắt buộc: `main@d0066be3421d7a4af161a1a18c77bacc3838c635` hoặc main mới hơn sau khi fetch.  
Tracking: #80, #45, #62, #63/#64, #61.

## 0. Trước khi làm

Đọc live `AGENTS.md`, README, decisions, planning, board, packet này và các issue/PR liên quan. Kiểm tra code hiện tại trước khi thêm dependency/architecture. Không sửa `content/**` để “làm test xanh”; fixtures phải ở test scope.

Codex sở hữu code/tests/build/CI trong packet. Không sửa README/board/governance/task packet, không tự verified/publish recipe, không deploy production, không dùng secret/paid provider.

## C1 — PWA/offline closure

Finding hiện tại: có `public/manifest.json` + PWA tests nhưng chưa có service worker code trên main.

Mục tiêu tối thiểu:
- service worker/app-shell strategy phù hợp static React/Vite;
- đăng ký SW an toàn, version/update behavior rõ;
- offline không làm mất phiên IndexedDB;
- không cache/ship HOLD dossiers/raw source dumps/private research;
- subpath/base path không hardcode sai;
- failure/update không gây loop hay blank app.

Tests:
- unit/integration cho registration/cache allowlist/version behavior;
- build/dist audit phải tiếp tục fail-closed;
- không tuyên bố real offline browser PASS cho đến T14.

Nếu cần dependency mới, ưu tiên nhỏ, miễn phí, lockfile rõ; không thêm framework nặng nếu native SW đủ.

## C2 — Basic SEO + trusted publication boundary

Hiện chưa thấy recipe JSON-LD/SEO implementation riêng.

Yêu cầu:
- metadata/JSON-LD/sitemap/robots chỉ phản ánh recipe public-approved từ generated public projection;
- `approvedCount=0`: không tạo recipe URL/JSON-LD/sitemap entry giả;
- canonical route phải khớp router/deep-link;
- không leak HOLD/synthetic IDs/raw source;
- nội dung SEO không bịa kcal/safety/rating/image;
- general site metadata được phép, recipe structured data chỉ khi evidence fields hợp lệ.

Viết tests cho zero-approved và approved synthetic fixture test-only.

## C3 — T14 automation/support

Không thay QA browser evidence bằng jsdom.

Codex chuẩn bị code/harness cần thiết để Maintainer/QA chạy thật:
- ưu tiên Playwright hoặc browser E2E tương đương nếu phù hợp repo;
- test deep-link/reload/back-forward/404/share;
- mobile 360 viewport + desktop;
- keyboard focus cơ bản;
- import/export/persistence paths có thể tự động hóa;
- offline/SW cases nếu harness hỗ trợ;
- Research Lab feature-gating/public safety.

Nếu Firefox binary/environment không chạy trong CI, ghi NOT VERIFIED thay vì giả PASS.

## C4 — Asset integration (#63/#64) — dependency gated

Chỉ bắt đầu sau khi asset pack đã được refresh/review trên fresh main.

Code integration:
- dùng manifest/icon API, không hardcode duplicate ID mapping trong nhiều component;
- fallback exact ingredient → category → other;
- accessible visible text/aria, icon decorative semantics đúng;
- render 16–128px không làm layout overflow;
- Wiki/Menu integration tách khỏi asset source ownership;
- tests fallback/missing symbol/path base.

Không sửa SVG source/rights claim nếu không được giao.

## C5 — Defect lane từ T14

Mọi FAIL browser do Maintainer ghi issue riêng:
- tái hiện;
- fix nhỏ, scoped;
- regression test;
- exact-head CI;
- không “fix” bằng cách nới fail-closed publication/content gate.

## C6 — Ratings verification support (#61)

Chỉ code nếu T14 phát hiện defect. Không mở rộng sang community rating/backend. Giữ private/local device semantics.

## Required CI before review

- `npm ci`
- `npm audit --audit-level=moderate`
- `npm run typecheck`
- `npm run lint`
- `npm test -- --run`
- `npm run build`
- official exact-head CI

Mỗi PR phải ghi số test thật, không copy count cũ.

## Branch strategy

Tách ít nhất:
- `feat/CODEX-pwa-offline`
- `feat/CODEX-seo-publication`
- `test/CODEX-t14-browser-harness`
- `feat/CODEX-ingredient-icon-integration` sau dependency gate.

Không gộp 4 workstream thành mega-PR nếu có thể review độc lập.

## Báo cáo cuối

`task | status | owner=Codex | branch/PR/full SHA | files | tests/exact-head CI | blockers | next Maintainer action`.

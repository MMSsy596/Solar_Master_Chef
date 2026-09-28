# CODE-01 R1 — PWA / offline closure review fixes

Tracking: PR #84, Issue #45, Issue #80.  
Reviewed implementation HEAD: `1c15035ca3a065daf1ee5623d833e1f6d0e8dec2`.  
Review baseline: `main@b677b8b6dea21f89a59f8da97b794847c3f093fc`.  
Status: **changes_requested**.

## Scope

Sửa đúng CODE-01. Không mở rộng sang CODE-02/03/04, không sửa content/research/governance ngoài file code/test cần thiết.

Files hiện tại thuộc scope:
- `public/sw.js`
- `src/pwa/registerServiceWorker.ts`
- `src/main.tsx`
- `tests/pwa.test.ts`

Có thể thêm script/helper test/build nhỏ nếu thực sự cần để tạo app-shell asset list xác định; phải giải thích trong PR.

## R1-01 — P0: precache app shell phải bao gồm bundle build thật

Hiện `APP_SHELL_URLS` chỉ có HTML/manifest/icons. Vite sinh JS/CSS có hash trong `dist/assets/`.

Rủi ro: lần tải đầu diễn ra trước khi service worker kiểm soát trang. Worker có thể cache `index.html` nhưng không có bundle hash; mất mạng ngay sau install có thể trả HTML nhưng app không boot.

Yêu cầu:
- thiết kế cách xác định/caching các JS/CSS app-shell build thật;
- không hardcode hash thủ công;
- trạng thái install thành công phải đồng nghĩa minimum offline shell có đủ tài nguyên để boot;
- build mới phải tự sinh/cập nhật danh sách cần cache hoặc có cơ chế tương đương deterministic.

Không tuyên bố browser PASS từ unit test.

## R1-02 — P0: base/subpath aware

Không dùng mặc định tuyệt đối `/sw.js`, `/`, `/index.html`, `/assets/` như giả định duy nhất.

Yêu cầu:
- client registration dùng `import.meta.env.BASE_URL` hoặc nguồn base tương đương;
- service worker derive base từ `self.registration.scope` / URL hợp lệ;
- cache/match path hoạt động cả root và ví dụ `/master-chef/`;
- thêm regression test non-root base.

Không sửa Vite base toàn dự án nếu không cần.

## R1-03 — P0: cache policy fail-closed

Hiện default GET branch có thể cache bất kỳ successful response nào ngoài `/api/`.

Yêu cầu:
- chỉ cache same-origin app-shell/static public resources được allowlist rõ;
- request ngoài allowlist: network-only, không runtime cache;
- không dựa vào việc “hôm nay dist chưa có private file” làm security boundary;
- không cache raw research/HOLD/private endpoint nếu sau này xuất hiện ở path khác `/api/`.

## R1-04 — P0: bind cache writes vào fetch lifetime

Các `cache.put()` hiện fire-and-forget.

Yêu cầu:
- dùng `event.waitUntil(...)` cho background cache write hoặc await write trong response chain;
- không để worker có thể kết thúc trước khi runtime cache ghi xong;
- test/harness phải kiểm logic này ở mức khả thi.

## R1-05 — P1: không swallow required precache failure

`cache.addAll(...).catch(...)` có thể fail nhưng vẫn chạy `skipWaiting()`.

Yêu cầu:
- required shell precache failure phải làm install không được coi là offline-ready;
- nếu có optional assets, phân biệt required/optional rõ;
- callback/success semantics không được claim cache thành công khi shell bắt buộc thiếu.

## R1-06 — P1: sửa wording offline persistence

Không dùng câu tuyệt đối “dữ liệu phiên ... vẫn được bảo toàn an toàn”.

Dùng claim giới hạn, ví dụ:
- app không chủ động xóa dữ liệu phiên đã lưu khi mất mạng;
- local browser storage vẫn có thể không khả dụng/bị quota/eviction/private-mode constraints.

## Acceptance

Trước Maintainer re-review:
- `npm ci`
- `npm audit --audit-level=moderate`
- `npm run typecheck`
- `npm run lint`
- `npm test -- --run`
- `npm run build`
- exact-head GitHub CI SUCCESS

PR phải báo số test mới thực tế.

Tối thiểu test thêm:
1. root base và non-root base `/master-chef/`;
2. built asset app-shell coverage hoặc deterministic equivalent;
3. non-allowlisted GET không cache;
4. cache write bound vào event lifetime;
5. required precache failure không trở thành valid install;
6. không regression no-reload-loop / IndexedDB repository behavior.

## Handoff

`CODE-01 R1 | status | Codex | branch/PR/full SHA | files | tests/exact-head CI | unresolved | Maintainer re-review`.

T14 Chrome/Firefox offline test chỉ chạy sau khi R1 code review đạt.

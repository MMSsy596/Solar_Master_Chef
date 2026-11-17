# CODE TASKS — WEB-MVP-CLOSURE-20260928

Baseline khi packet này được tạo: `main@43b73cb8fa0003300e894f32a7c62b54cc7a90bc`, post-main CI #252 / run `36389485596` SUCCESS.

## Quy tắc sử dụng

File này chỉ chứa các việc **cần sửa code/test/build/CI**. Mọi research, source audit, content review, content/data normalization, QA evidence review, governance, task-board, publication approval và release gate do Maintainer hiện tại đảm nhiệm, không giao cho agent code.

Trước khi làm, agent phải đọc live:
- `AGENTS.md`
- `README.md`
- `docs/decisions.md`
- `docs/planning/`
- `docs/task-board.md`
- Issue #80 và issue cụ thể của task

Luôn fetch main mới nhất; baseline trong packet là mốc tham chiếu, không phải lý do bỏ qua commit mới.

Không sửa `content/**`, research dossiers, board, README hoặc governance để làm test xanh. Không tự verified/publish recipe. Không deploy production. Không force-push.

## CODE-01 — PWA / offline closure

Tracking: #45, #80, PR #84.

**Maintainer review:** implementation HEAD `1c15035ca3a065daf1ee5623d833e1f6d0e8dec2` is `changes_requested`. Active fix packet: [`CODE_01_PWA_OFFLINE_R1_20260928.md`](CODE_01_PWA_OFFLINE_R1_20260928.md). R1 supersedes the original CODE-01 acceptance checklist until re-review.

Finding hiện tại: repo có `public/manifest.json` và PWA tests nhưng chưa có service worker implementation.

Yêu cầu:
1. Thêm service worker/app-shell strategy phù hợp Vite static build.
2. Đăng ký SW an toàn, có version/update behavior rõ.
3. Offline không làm mất phiên IndexedDB.
4. Không cache/ship HOLD dossiers, raw research/source dumps hoặc secret.
5. Không hardcode sai base/subpath.
6. Failure/update không gây reload loop hoặc blank app.

Acceptance:
- unit/integration tests cho registration/cache/version behavior;
- `npm run build` vẫn chạy dist leakage audit;
- không tuyên bố browser offline PASS nếu chưa có T14 execution thật.

Branch gợi ý: `feat/CODEX-pwa-offline`.

## CODE-02 — Basic SEO theo trusted public projection

Tracking: #62, #80.

Yêu cầu:
1. General site metadata hợp lệ.
2. Recipe metadata/JSON-LD/sitemap/robots chỉ dựa trên public-approved generated projection.
3. `approvedCount=0`: không sinh recipe URL, JSON-LD hoặc sitemap entry giả.
4. Canonical route khớp router.
5. Không leak HOLD/synthetic IDs/raw source.
6. Không bịa kcal, rating, safety, image hoặc quyền sử dụng.

Tests:
- zero-approved;
- approved synthetic fixture chỉ trong test;
- dist audit không leak dữ liệu private/HOLD.

Branch gợi ý: `feat/CODEX-seo-publication`.

## CODE-03 — T14 browser harness/support

Tracking: #45, #80.

Mục tiêu: cung cấp harness để Maintainer chạy browser thật; harness không thay thế QA acceptance.

Ưu tiên Playwright hoặc giải pháp tương đương nếu phù hợp repo.

Các case nên hỗ trợ:
- deep-link/reload/back-forward/404/share;
- desktop + viewport mobile 360px;
- keyboard focus/navigation cơ bản;
- IndexedDB save/reload;
- import/export session;
- offline/SW nếu khả thi;
- Research Lab feature gating;
- public safe-empty behavior.

Nếu Firefox/browser binary không khả dụng trong môi trường CI, ghi rõ NOT VERIFIED; không fake PASS.

Branch gợi ý: `test/CODEX-t14-browser-harness`.

## CODE-04 — Asset integration sau asset gate

Tracking: #63/#64, #80.

Chỉ bắt đầu sau khi Maintainer hoàn tất non-code review/refresh asset pack.

Yêu cầu code:
- API/manifest mapping tập trung;
- fallback exact ingredient → category → other;
- không duplicate mapping rải nhiều component;
- accessibility/aria hợp lý;
- Wiki/Menu integration;
- path/base URL đúng;
- tests missing symbol/fallback.

Không sửa asset source/license claim trong task code này.

Branch gợi ý: `feat/CODEX-ingredient-icon-integration`.

## CODE-05 — Defect lane từ T14

Chỉ mở khi Maintainer ghi issue lỗi tái hiện được.

Mỗi defect:
1. reproduce;
2. fix scoped;
3. regression test;
4. exact-head CI;
5. không nới fail-closed publication/content gate.

## CODE-06 — Ratings persistence defects

Tracking: #61.

Không thêm feature nếu T14 chưa chứng minh defect. Nếu có lỗi thật, chỉ sửa local/private ratings/notes persistence/import/export/error semantics; không mở community rating/backend.

## CI bắt buộc cho mọi PR code

- `npm ci`
- `npm audit --audit-level=moderate`
- `npm run typecheck`
- `npm run lint`
- `npm test -- --run`
- `npm run build`
- official exact-head CI

Không copy số test cũ. Báo số thực của HEAD.

## Handoff

`task | status | executor | branch/PR/full SHA | files | tests/exact-head CI | blockers | next Maintainer review`.

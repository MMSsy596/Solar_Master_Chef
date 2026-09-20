# 04 — IMPLEMENTATION ROADMAP (task-ready, chưa thực thi)

> **For agentic workers:** thực hiện từng task nhỏ, viết test trước logic, verify mới báo hoàn thành. Tài liệu này là kế hoạch đề xuất; cần chủ dự án duyệt contract trước khi bắt đầu code. Chủ dự án đang chọn ba vai trò AGY / Codex / ChatGPT, không ngầm giả định ba agent tự kết nối với nhau.

**Goal:** MVP Cooking Wiki chạy trên static hosting với 30 công thức verified, khớp nguyên liệu, tính định lượng không trừ đôi, danh sách mua và hướng dẫn nấu.
**Architecture:** React/TypeScript/Vite, catalog JSON validated at build time, domain engine thuần, IndexedDB session adapter, Cloudflare Pages static. Phần cộng tác sử dụng backend sau MVP.
**Spec:** `01_PROJECT_CONTEXT.md`; contracts: `02_ARCHITECTURE_CONTRACTS.md`; dữ liệu: `03_DATA_PLAYBOOK.md`.

## Phase 0 — thiết lập và khóa hợp đồng (P0, chặn các task khác)
### T00: Chốt scope + convention (Owner: ChatGPT soạn, người dùng duyệt)
Output: xác nhận hoặc sửa tám quyết định trong context; danh sách điều kiện không bao gồm trong MVP; `docs/decisions.md`. Test: so spec với yêu cầu; chỉ có một lựa chọn tech stack, storage và phạm vi đánh giá. Không đổi contract khi agent đã nhận task mà không tạo ADR.
### T01: Scaffold repo + CI (Owner: Codex; phụ thuộc T00)
Create: `package.json`, lockfile, Vite React TS config, `AGENTS.md`, `README.md`, `src/`, `tests/`, `.github/workflows/ci.yml`, `docs/*` từ gói plan. CI chạy `npm ci`, `npm run typecheck`, `npm run lint`, `npm test -- --run`, `npm run build`. Bắt đầu bằng smoke test homepage, cho test thất bại trước khi tạo giao diện, rồi thực hiện tối thiểu để pass. DoD: build & CI xanh trên PR, deploy preview đọc được, không có key trong bundle. Không cố deploy khi chưa có tài khoản/remote của chủ dự án.
### T02: Data contract v1 (Owner: ChatGPT thiết kế/review; Codex áp dụng; AGY góp ý)
Create: `schemas/ingredient.schema.json`, `schemas/recipe.schema.json`, `src/domain/types.ts`, `scripts/validate-content.ts`, fixture mẫu riêng `tests/fixtures`. Test: thiếu id, trùng alias không xử lý được, lượng âm, unit sai, step cycle, verified thiếu nguồn/reviewer => FAIL; một fixture hợp lệ => PASS. DoD: schemaVersion=1, core type và migration policy chốt; không có `any` để né lỗi.

## Phase 1 — nghiên cứu và engine song song sau T02; recipe verified chỉ merge sau ingredient catalog T03
### T03: Seed ingredients (AGY; Codex validator; ChatGPT review)
Create: `content/ingredients/*.json`, `content/sources.json`; trước tiên canonical IDs của 30 món, aliases và purchaseGroupId; ghi conversion có nguồn và trạng thái verified; batch PR không giao nhau với code. Test: tất cả recipe ingredientId resolve; không có hai IDs đồng nghĩa không chủ đích; không quy đổi piece->g thiếu nguồn.
### T04: Seed recipes batch A/B/C (AGY; ChatGPT QA)
Create: `content/recipes/*.json` với 3 batch mỗi batch 10 verified (ưu tiên 30 tổng, không nhất thiết đều 10 nếu chất lượng chưa đạt). Mỗi PR có URLs, nguồn quyền ảnh, baseServings, steps, dụng cụ, status. Test CI schema và bảng kiểm `03_DATA_PLAYBOOK.md`; blocker an toàn -> giữ draft. Không merge một batch chỉ vì đủ số lượng.
### T05: Core quantity + scaling (Codex; ChatGPT viết đối chiếu)
Create: `src/domain/units.ts`, `scale.ts`, `tests/domain/units.test.ts`, `scale.test.ts`. Test red-green: kg/g; ml/l; reject g/ml without density; unknown piece; 800g->1000g factor 1.25; `seasoning:review` không nhân tuyến tính; servings ngoài [min,max] có warning/blocked theo rule. DoD: pure functions, no rounding early, công thức nấu không tự sửa dữ liệu verified.
### T06: Stock allocation (Codex; ChatGPT review)
Create: `src/domain/allocate.ts`, `tests/domain/allocate.test.ts`. Test 1kg/800g còn 200; 1kg/1.2kg thiếu 200; 800+400 từ 1kg thiếu 200; unknown không trở thành sufficient; edit/remove menu recompute không double-deduct; two lots expiry handling. DoD: output perDish/shopping/remaining đúng, không quantity âm và không allocate expired stock.
### T07: Recommendation (Codex, sau T03/T04 sample + T05)
Create: `src/domain/recommend.ts` + unit tests. Test: allergy strict exclude; meal filter; time/equipment; confirmed enough vs shopping vs unknown; deterministic ordering + explanation; nutrition unknown không được coi là đạt kcal. DoD: người dùng chọn mode strict/allow shopping; không cần AI runtime.

## Phase 2 — tổng hợp thực đơn, mua sắm, nấu
### T08: Shopping aggregation (Codex, sau T06 + T03)
Create: `src/domain/shopping.ts` + tests. Gộp theo canonical/purchaseGroup được duyệt, không gộp ba chỉ với nạc vai chỉ vì cùng "thịt heo"; tách nguyên liệu perDish vs tổng, needed vs pack-rounded buy; món tiêu thụ; nhóm bảo quản. Test: một nguyên liệu dùng 3 món có tổng thiếu đúng; pack 300 từ shortage 200 => buy 300; lựa chọn thay thế không tự động khi ảnh hưởng dị ứng/công thức.
### T09: Cooking DAG (Codex, sau T04 có steps)
Create: `src/domain/schedule.ts` + tests. Sort theo phụ thuộc, cycle detection, thứ tự sơ chế/ướp/cook; không ước tính hoàn thành dựa nhân time theo factor; resource constraint một bếp/một chảo; cảnh báo raw/cooked cross contamination. DoD: luôn có thứ tự hợp lệ hoặc báo nội dung công thức không hợp lệ; không quảng cáo lịch tối ưu tuyệt đối.
### T10: Local persistence + export/import (Codex, sau T02)
Create: `src/repositories/session.ts`, tests repository; IndexedDB transaction, schemaVersion, export/import có validate, kiểm tra file size và lỗi quota; có thao tác backup rõ ràng. Test: reload session, invalid JSON, incompatible version, quota error, incognito storage ephemeral; không hứa sync cross-device. DoD: import không ghi đè im lặng khi đã có dữ liệu; yêu cầu xác nhận thay thế/merge nếu hỗ trợ.

## Phase 3 — UI và phát hành
### T11: Page wiki + finder (Codex, sau T04 sample + T07)
Create: `src/pages/Home.tsx`, `Recipe.tsx`, component search/filter; trang recipe metadata/nguồn/khẩu phần/cảnh báo và JSON-LD chỉ khi có dữ liệu thật. Test: search aliases, deep links, URL reload, mobile 360px, keyboard basic.
### T12: Menu draft + confirmation (Codex, sau T05/T06/T10)
Create: `src/pages/Menu.tsx` + dialog quyết định dùng 800/1000, mua thêm/giảm món; per-dish allocation. E2E: 1kg -> 800g dư 200; choose 1kg -> seasoning review; 1.2kg -> shortage 200; sửa và xóa món không trừ lặp.
### T13: Shopping + cooking UI (Codex, sau T08/T09/T10)
Create: `src/pages/Shopping.tsx`, `Cooking.tsx` + print stylesheet; 2 lists, group/categorize, tick checklist, chế độ nấu từng bước; khi thiếu dữ liệu hiển thị unknown. E2E reload, mobile, print, offline fallback (nếu đã cache), không mất ghi chú.
### T14: QA, accessibility, security, deploy (ChatGPT reviewer; Codex fix; chủ dự án phát hành)
Run full CI + Playwright smoke; validate 30 recipe; kiểm tra bundle không có secrets, license ảnh, contrast, focus, HTML sanitize, schema rich-result, liên kết nguồn, lỗi import/qua quota/offline. Deploy preview -> kiểm tra mobile Android thực -> release. Không tuyên bố thành công khi chưa có log kiểm thử/URL live.

## Phase 4 — sau MVP, mỗi phân hệ có spec/plan riêng
T15 authentication and permission; T16 group event-based shopping with optimistic concurrency and audit; T17 reviews with spam moderation; T18 PWA offline strategy and Android reuse. Chỉ làm sau khi người dùng chốt thứ tự ưu tiên và storage backend; không nhồi vào PR MVP.

## Critical path và phân công
`T00 -> T01 -> T02 -> (AGY T03 -> T04 || Codex T05 -> T06 và T10) -> T07/T08/T09 -> T11/T12/T13 -> T14`; AGY có thể nghiên cứu nguồn trước T03 nhưng chỉ merge recipe verified sau khi canonical ingredients đã chốt.
ChatGPT review schema và acceptance ngay khi T02; review nội dung theo batch, review result tests; AGY không trực tiếp sửa domain engine; Codex không tự viết đè công thức AGY đang curate. Trên thực tế, AGY nghiên cứu bản thô có thể bắt đầu T00 nhưng chỉ commit JSON theo T02.

## Mẫu chu kỳ test của mỗi task
1. Viết case fail tương ứng nội dung task trong `tests/domain/*.test.ts` hoặc `tests/e2e/*.spec.ts`.
2. `npm test -- --run` theo đường dẫn thích hợp; xác nhận fail đúng vì chưa có tính năng.
3. Implement tối thiểu, chạy lại test riêng cho pass.
4. `npm run typecheck && npm run lint && npm test -- --run && npm run build`.
5. Commit với scope task, cập nhật board kèm bằng chứng CI/PR, mở PR; merge chỉ sau review/accept.

Mỗi task có thể bị reject độc lập; tuyệt đối không đánh dấu done chỉ vì agent nói “đã làm”.

## Acceptance bổ sung (đưa vào task đã có, không mở subsystem riêng)
- T02: định nghĩa contract per-dish/global shopping với required, allocated, shortage, unknown, purchase quantity, consumers. Các trường derived phải phản ánh cùng một allocation result.
- T07: gợi ý đồ uống verified như optional recipe; không tự động đưa vào menu/giỏ mua.
- T08: shopping UI có tổng lượng cần dùng, có sẵn đã phân bổ, thiếu, chưa rõ và lượng mua theo quy cách. Không gọi confirmed shortage khi inventory unknown.
- T12/T13: xác nhận đồ uống => rerun toàn menu allocation; cancel => không thay đổi tồn kho hay shopping.

# Solar Master Chef — task board theo chứng cứ

**Snapshot biên soạn:** 2026-09-25 (Asia/Bangkok). Baseline `main`: [`937acf61`](https://github.com/MMSsy596/Solar_Master_Chef/commit/937acf61f3038b03804885848a00343dbbbce89b). **Post-main CI run #213 SUCCESS**. Giai đoạn dự án: Chuyển trục từ “code feature” sang **Chuẩn hóa → Tích hợp → QA → Content → Release**. Quyết định điều phối bền vững được ghi nhận tại [Issue #48 (comment 5819157230)](https://github.com/MMSsy596/Solar_Master_Chef/issues/48). Nguồn quy chế: [AGENTS](../AGENTS.md), [decisions](decisions.md), [planning](planning/). Các bản handoff cũ và PR lệch nhánh chỉ là ngữ cảnh lịch sử, không chứng minh trạng thái mới.

## A. Đã tích hợp trên `main` (chỉ trong phạm vi nghiệm thu thực)

| Task / Đầu ra | Merge có thật + CI | Phạm vi nghiệm thu và giới hạn thực tế |
|---|---|---|
| **T01 nền React/Vite/TS** | [PR #6](https://github.com/MMSsy596/Solar_Master_Chef/pull/6), merge `f75d81d4`, [main CI 35513160360](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35513160360) SUCCESS | Khung web và CI; KHÔNG phải MVP đầy đủ. |
| **Quy chế và governance** | [#11](https://github.com/MMSsy596/Solar_Master_Chef/pull/11) merge `5e9cb6d7`, [CI 35513319291](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35513319291) SUCCESS; follow-up #13/#16/#17/#23/#24/#26/#27/#32/#34 | Quy chế và phân quyền file, không có quyền kỹ thuật ngầm hay tự ping chat. |
| **Báo cáo QA lịch sử** | [PR #18](https://github.com/MMSsy596/Solar_Master_Chef/pull/18) merge `2503ba64`, [CI 35520373353](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35520373353) SUCCESS; [#25](https://github.com/MMSsy596/Solar_Master_Chef/pull/25) merge `0f637319`, [CI 35522045304](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35522045304) SUCCESS | Chỉ audit giấy tờ; không cấp chứng nhận an toàn thực phẩm. |
| **T02 schema v1** | [PR #19](https://github.com/MMSsy596/Solar_Master_Chef/pull/19) merge `31bdd3f6`, [main CI 35523519894](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35523519894) SUCCESS; [Issue #2](https://github.com/MMSsy596/Solar_Master_Chef/issues/2) closed | Frozen kỹ thuật schemaVersion 1; không tự bịa edible yield, allergen clearance hay SKU. |
| **T05 scale/unit** | [PR #28](https://github.com/MMSsy596/Solar_Master_Chef/pull/28), merge `fe456a2a`, [main CI 35548181949](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35548181949) SUCCESS | 45 synthetic tests; review quantity trả về null, không tự scale gia vị/thời gian nấu hay g↔ml. |
| **T06 stock allocation** | [PR #35](https://github.com/MMSsy596/Solar_Master_Chef/pull/35), merge `6289d955`, [main CI 35552701787](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35552701787) SUCCESS | 60 synthetic tests; immutable original snapshot/date explicit, không ghi đè kho vật lý. |
| **T08 shopping engine** | Tích hợp trên `main` (`src/domain/shopping.ts`), merge `937acf61`, [main CI #213](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/213) SUCCESS | 10 unit tests PASS; pack rounding nguyên dương, bảo toàn unassigned, không tự suy ra lượng mua khi stock unknown. **Supersedes PR #57** (byte-for-byte identical). |
| **T07 recommend engine** | Tích hợp trên `main` (`src/domain/recommend.ts`), merge `937acf61`, [main CI #213](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/213) SUCCESS | 13 unit tests PASS; ADR #59 compliant: fail-closed trong public mode (0 suggestions, 0 catalog leak), unknown != 0, strict allergy safe, không tự suy ra lượng mua. |
| **T09 cooking schedule DAG** | Tích hợp trên `main` (`src/domain/schedule.ts`), merge `937acf61`, [main CI #213](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/213) SUCCESS | 7 unit tests PASS + 4 sidecar annotation tests PASS; IANA timezone explicit, phát hiện chu trình DAG, fail-closed (status: BLOCKED, timeline: null) khi thiếu timing/stage/equipment evidence. |
| **T10 session persistence & atomicity** | [PR #31](https://github.com/MMSsy596/Solar_Master_Chef/pull/31) merge `8013d955` + fix/baseline-integration merge `937acf61`, [main CI #213](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/213) SUCCESS | 28 repository/persistence tests PASS; debounced single-save (500ms), sessionRevision guard, catalog reevaluation lock (`needsReevaluation`), và **P0 preflight import validation** (không mở IDB transaction khi backup chứa món không đủ điều kiện). |
| **T11 Wiki UI** | Tích hợp trên `main` (`src/features/wiki/WikiPage.tsx`), merge `937acf61`, [main CI #213](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/213) SUCCESS | 4 unit tests PASS; tra cứu 10 nguyên liệu schema v1, lọc danh mục, hiển thị nguồn gốc provenance. **Supersedes PR #53**. |
| **T12 Menu & Pantry UI** | Tích hợp trên `main` (`src/pages/Menu.tsx`), merge `937acf61`, [main CI #213](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/213) SUCCESS | 8 unit tests PASS; quản lý lô kho (lots), số suất [minServings, maxServings], phân bổ tồn kho T06, banner reevaluation, modal gợi ý nấu trọn Q02. **Supersedes PR #42**. |
| **T13 Checklist UI & Group Sharing** | Tích hợp trên `main` (`src/features/checklist/ChecklistPage.tsx`), merge `937acf61`, [main CI #213](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/213) SUCCESS | 8 checklist tests + 9 groupShopping tests PASS; danh sách mua sắm theo món và tổng hợp (T08), mẹo chọn mua tươi ngon, phân công nhóm và chia sẻ link URL Base64 (chống prototype pollution, chặn quantity âm). **Supersedes PR #54**. |
| **Bundle Isolation & Dist Audit** | Tích hợp trên `main` (`scripts/assert-public-dist.mjs`), merge `937acf61`, [main CI #213](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/213) SUCCESS | Chạy tự động trong `npm run build`: quét toàn bộ artifact text trong `dist/`, cấm hoàn toàn 13 synthetic/HOLD sentinels lọt vào production bundle. |
| **T04 nghiên cứu 30 hồ sơ** | A [#7](https://github.com/MMSsy596/Solar_Master_Chef/pull/7) merge `f03e692b`, B [#10](https://github.com/MMSsy596/Solar_Master_Chef/pull/10) merge `ab117393`, C [#9](https://github.com/MMSsy596/Solar_Master_Chef/pull/9) merge `e028e5f4` [CI SUCCESS] | Tích hợp 3 hồ sơ Markdown; 6 blocked, 24 needs_review, 30 QA HOLD, ZERO recipe verified/published trên public. |

## B. Trạng thái Reconcile PR & Issue cũ (Không merge lại, đóng dưới dạng superseded)

| PR / Issue | Module | Trạng thái đối soát so với `main` (`937acf61`) | Quyết định điều phối |
|---|---|---|---|
| **PR #57** | T08 shopping | `shopping.ts` và test trên PR #57 giống **byte-for-byte** với bản trên `main`. PR lệch 55+ commit. | **SUPERSEDED**. Đóng PR #57, không merge lại. |
| **PR #42** | T12 Menu design | Thiết kế slice ban đầu đã được thay thế hoàn toàn bởi `Menu.tsx` trên `main` (có đầy đủ T06, T10, reevaluation, Q02 modal). | **SUPERSEDED**. Đóng PR #42. |
| **PR #53** | T11 Wiki design | Implementation `WikiPage.tsx` trên `main` đã hoàn chỉnh cho 10 nguyên liệu chuẩn hóa v1. | **SUPERSEDED**. Đóng PR #53. |
| **PR #54** | T13 Checklist design | Implementation `ChecklistPage.tsx` trên `main` đã tích hợp T08, mẹo chọn mua và Client-First group sharing. | **SUPERSEDED**. Đóng PR #54. |
| **PR #52 / Issue #52** | Governance / Baseline | Các yêu cầu baseline integration đã được giải quyết trọn vẹn tại merge commit `937acf61`. | **RECONCILED / CLOSED**. |
| **PR #64** | ASSET-01 icon nguyên liệu | Nhánh `feat/ASSET-01-ingredient-icons` chứa SVG icons nhưng lệch 60+ commit so với `main`. | **REBASE / FRESH PR**. Cần rebase sạch trên `main`, kiểm tra accessibility, sprite SVG light/dark mode trước khi tích hợp vào UI. |

## C. Thứ tự ưu tiên thực thi (Roadmap P0 → P6)

- [x] **P0: Reconcile task board + PR/issue cũ** — Cập nhật task-board theo baseline `main` `937acf61`; đối soát và ghi nhận supersede các PR #42, #52, #53, #54, #57; lên kế hoạch rebase #64.
- [x] **P1: Audit T08 → T07 → T09 trên code đang ở `main`** —
  - **T08**: Đạt hợp đồng T06 allocation view, pack rounding strictly positive integers, unassigned preservation, `unknownStock === true` -> `unresolved-stock`, 10/10 tests PASS.
  - **T07**: Đạt ADR #59, fail-closed public mode (0 suggestions), `unknown !== 0`, strict allergy safe, không tự ý suy ra lượng mua, 13/13 tests PASS.
  - **T09**: Đạt ADR #59 DAG serial schedule, IANA timezone explicit, phát hiện cycle, fail-closed khi thiếu timing/stage/equipment/safety evidence, 7/7 tests + 4/4 sidecar tests PASS.
- [x] **P1: Reconcile T11 / T12 / T13** — Đối chiếu code UI trên `main` với các acceptance criteria; ghi nhận implementation đã hoàn chỉnh. *Lưu ý*: Trạng thái “đã mua/đã nhận hàng” của T13 hiện ở local React state / URL payload, nếu muốn lưu bền vững vào IndexedDB thì cần ADR riêng mở rộng schema SessionDraft.
- [ ] **P2: Hoàn thiện #58 App / Router** — **Trọng tâm engineering mới**: Chuyển đổi navigation từ state tab sang URL/deep-linking thật:
  - Định tuyến client-side: `/` (Trợ lý), `/menu` (Thực đơn & Kho), `/goi-y` (Gợi ý món), `/mua-sam` (Checklist mua sắm), `/tu-dien` (Từ điển món ăn), `/tu-dien/:id` (Chi tiết nguyên liệu/công thức).
  - Deep-link hỗ trợ chia sẻ nhóm qua URL (`/mua-sam?share=...`), reload trang giữ đúng màn hình, xử lý 404 Not Found, quản lý focus và responsive mobile.
- [ ] **P3: T14 Real-Browser QA** — Kiểm thử trên trình duyệt thật (Chrome + Firefox, desktop 1280px + mobile 360px):
  - IndexedDB persistence, import/export tệp JSON, offline service worker/manifest, deep-link navigation, keyboard accessibility. Ghi nhận rõ từng case `PASS`, `FAIL`, `NOT_RUN`.
- [ ] **P4 song song: QA 30 công thức + AGY + Research** — **Blocker lớn nhất cho việc mở public**:
  - Ứng dụng public hiện tại giữ an toàn fail-closed (0 recipes). Cần pipeline kiểm duyệt nội dung thực: đối soát nguồn gốc, định lượng, an toàn thực phẩm, bản quyền hình ảnh/văn bản và publication manifest.
  - Chuyển từng recipe từ `HOLD` sang `verified` chỉ khi có đầy đủ bằng chứng và Owner phê duyệt.
- [ ] **P5: Icon nguyên liệu #64** — Rebase/fresh PR nhánh `feat/ASSET-01-ingredient-icons` trên `main`, kiểm tra accessibility, sprite SVG tỉ lệ 16–128px và tương thích theme light/dark trước khi gắn vào UI Wiki/Menu.
- [ ] **P6: Release Candidate & Web MVP Gate** — Khi CI xanh + dist audit không rò rỉ + manifest đạt + browser QA đạt + deployed SHA khớp HEAD main, trình Project Owner nghiệm thu phát hành Web MVP. (Các tính năng Login, Backend group, Community rating, Android native app để lại giai đoạn sau MVP).

---
**Báo cáo theo phiên:** `task | status | owner | branch/PR/full SHA | files | tests/official exact-head CI + post-main CI nếu merge | blockers | next action`. `done` chỉ khi acceptance phạm vi đã đạt, đã merge và CI main xác nhận.
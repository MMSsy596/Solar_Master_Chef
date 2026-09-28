# Solar Master Chef — task board theo chứng cứ

**Snapshot biên soạn:** 2026-09-28 (Asia/Bangkok). Current accepted baseline `main`: [`43b73cb8`](https://github.com/MMSsy596/Solar_Master_Chef/commit/43b73cb8fa0003300e894f32a7c62b54cc7a90bc), **post-main CI #252 / run `36389485596` SUCCESS**. Stage: [`WEB-MVP-CLOSURE-20260928`](governance/WEB_MVP_CLOSURE_20260928.md), Issue #80. Project Owner rule: **code tasks → Markdown packet; all non-code → Maintainer thực hiện trực tiếp**. Code source: [`CODE_TASKS_WEB_MVP_CLOSURE_20260928.md`](governance/CODE_TASKS_WEB_MVP_CLOSURE_20260928.md). Nguồn quy chế: [AGENTS](../AGENTS.md), [decisions](decisions.md), [planning](planning/).

## A. Đã tích hợp trên `main` (chỉ trong phạm vi nghiệm thu thực)

| Task / Đầu ra | Merge có thật + CI | Phạm vi nghiệm thu và giới hạn thực tế |
|---|---|---|
| **T01 nền React/Vite/TS** | [PR #6](https://github.com/MMSsy596/Solar_Master_Chef/pull/6), merge `f75d81d4`, [main CI 35513160360](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35513160360) SUCCESS | Khung web và CI; KHÔNG phải MVP đầy đủ. |
| **Quy chế và governance** | [#11](https://github.com/MMSsy596/Solar_Master_Chef/pull/11) merge `5e9cb6d7`, [CI 35513319291](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35513319291) SUCCESS; follow-up #13/#16/#17/#23/#24/#26/#27/#32/#34 | Quy chế và phân quyền file, không có quyền kỹ thuật ngầm hay tự ping chat. |
| **Báo cáo QA lịch sử** | [PR #18](https://github.com/MMSsy596/Solar_Master_Chef/pull/18) merge `2503ba64`, [CI 35520373353](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35520373353) SUCCESS; [#25](https://github.com/MMSsy596/Solar_Master_Chef/pull/25) merge `0f637319`, [CI 35522045304](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35522045304) SUCCESS | Chỉ audit giấy tờ; không cấp chứng nhận an toàn thực phẩm. |
| **T02 schema v1** | [PR #19](https://github.com/MMSsy596/Solar_Master_Chef/pull/19) merge `31bdd3f6`, [main CI 35523519894](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35523519894) SUCCESS; [Issue #2](https://github.com/MMSsy596/Solar_Master_Chef/issues/2) closed | Frozen kỹ thuật schemaVersion 1; không tự bịa edible yield, allergen clearance hay SKU. |
| **T05 scale/unit** | [PR #28](https://github.com/MMSsy596/Solar_Master_Chef/pull/28), merge `fe456a2a`, [main CI 35548181949](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35548181949) SUCCESS | 45 synthetic tests; review quantity trả về null, không tự scale gia vị/thời gian nấu hay g↔ml. |
| **T06 stock allocation** | [PR #35](https://github.com/MMSsy596/Solar_Master_Chef/pull/35), merge `6289d955`, [main CI 35552701787](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35552701787) SUCCESS | 60 synthetic tests; immutable original snapshot/date explicit, không ghi đè kho vật lý. |
| **T08 shopping engine** | Tích hợp trên `main` (`src/domain/shopping.ts`), merge `937acf61`, [main CI #213](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/36025776378) SUCCESS | 10 unit tests PASS; pack rounding nguyên dương, bảo toàn unassigned, không tự suy ra lượng mua khi stock unknown. **Supersedes PR #57** (byte-for-byte identical). |
| **T07 recommend engine** | Tích hợp trên `main` (`src/domain/recommend.ts`), merge `937acf61`, [main CI #213](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/36025776378) SUCCESS | 13 unit tests PASS; ADR #59 compliant: fail-closed trong public mode (0 suggestions, 0 catalog leak), unknown != 0, strict allergy safe, không tự suy ra lượng mua. |
| **T09 cooking schedule DAG** | Tích hợp trên `main` (`src/domain/schedule.ts`), merge `937acf61`, [main CI #213](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/36025776378) SUCCESS | 7 unit tests PASS + 4 sidecar annotation tests PASS; IANA timezone explicit, phát hiện chu trình DAG, fail-closed (status: BLOCKED, timeline: null) khi thiếu timing/stage/equipment evidence. |
| **T10 session persistence & atomicity** | [PR #31](https://github.com/MMSsy596/Solar_Master_Chef/pull/31) merge `8013d955` + fix/baseline-integration merge `937acf61`, [main CI #213](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/36025776378) SUCCESS | 28 repository/persistence tests PASS; debounced single-save (500ms), sessionRevision guard, catalog reevaluation lock (`needsReevaluation`), và **P0 preflight import validation** (không mở IDB transaction khi backup chứa món không đủ điều kiện). |
| **T11 Wiki UI** | Tích hợp trên `main` (`src/features/wiki/WikiPage.tsx`), merge `937acf61`, [main CI #213](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/36025776378) SUCCESS | 4 component tests PASS. Đây là **recipe wiki shell**: public hiện hiển thị empty state vì catalog có 0 recipe; tìm kiếm/filter/detail chỉ hoạt động khi có recipe đủ eligibility. `defaultSources` hiện rỗng nên không claim provenance UI đã hoàn tất cho nội dung thật. **PR #53 đã đóng superseded**. |
| **T12 Menu & Pantry UI** | Tích hợp trên `main` (`src/pages/Menu.tsx`), merge `937acf61`, [main CI #213](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/36025776378) SUCCESS | 8 component tests PASS; quản lý lots, unknown/known stock, servings, T06 allocation, T08 derived shopping, reevaluation và Q02 confirmation. Đây là code-level acceptance; browser/mobile acceptance vẫn thuộc T14. **PR #42 đã đóng superseded**. |
| **T13 Checklist UI & Group Sharing** | Tích hợp trên `main` (`src/features/checklist/ChecklistPage.tsx`), merge `937acf61`, [main CI #213](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/36025776378) SUCCESS | 8 checklist tests + 9 groupShopping tests PASS; checklist mua/nấu, T09 schedule adapter, local group assignment/share payload validation. Public baseline chỉ hiển thị thông báo **chưa có hướng dẫn chọn mua đã được kiểm duyệt**; không claim “tươi ngon/an toàn”. Checkbox/group state chưa bền vững qua IndexedDB; muốn persist cần ADR/schema riêng. **PR #54 đã đóng superseded**. |
| **Bundle Isolation & Dist Audit** | Tích hợp trên `main` (`scripts/assert-public-dist.mjs`), merge `937acf61`, [main CI #213](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/36025776378) SUCCESS | Chạy tự động trong `npm run build`: quét toàn bộ artifact text trong `dist/`, cấm hoàn toàn synthetic/HOLD sentinels và API keys lọt vào production bundle. |
| **T04 nghiên cứu 30 hồ sơ** | A [#7](https://github.com/MMSsy596/Solar_Master_Chef/pull/7) merge `f03e692b`, B [#10](https://github.com/MMSsy596/Solar_Master_Chef/pull/10) merge `ab117393`, C [#9](https://github.com/MMSsy596/Solar_Master_Chef/pull/9) merge `e028e5f4` [CI SUCCESS] | Tích hợp 3 hồ sơ Markdown; 6 blocked, 24 needs_review, 30 QA HOLD, ZERO recipe verified/published trên public. |
| **Personal ratings & private notes (#61)** | [PR #75](https://github.com/MMSsy596/Solar_Master_Chef/pull/75), merge `a692156b`, [post-main CI #240](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/36229316990) SUCCESS | Code local/private đã tích hợp. Issue #61 chỉ còn T14 browser acceptance cho persistence/import/export/error semantics; không phải community rating. |
| **AGY-CODE-FINAL research/publication pipeline (#77)** | [PR #78](https://github.com/MMSsy596/Solar_Master_Chef/pull/78), exact head `d5b51097`, merge `d0066be3`, [exact-head CI #249](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/36376992122) SUCCESS + [post-main CI #250](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/36378302695) SUCCESS | Issue #77 DONE cho code scope: research engine, publication manifest/digest, safe-empty projection và dist hardening. Không đồng nghĩa recipe verified, T14 done hay production release. |

## A1. Stage hiện hành và PR còn mở

| Workstream | Owner | Trạng thái / nguồn giao việc |
|---|---|---|
| **Governance truthfulness / #79** | Maintainer | **DONE**: #79 closed by PR #81, merge `43b73cb8`, post-main CI #252 SUCCESS. |
| **Non-code content/data/research/QA/release** | Maintainer | Thực hiện trực tiếp; AGY non-code packet đã superseded. |
| **Code/test/build/CI** | Code agent qua `.md` | [Unified code packet](governance/CODE_TASKS_WEB_MVP_CLOSURE_20260928.md). |
| **PR #52 / T14** | Maintainer QA acceptance | **CLOSED / SUPERSEDED**; historical evidence only. Live acceptance gate remains Issue #45 on fresh main. |
| **PR #64 / ASSET-01** | Maintainer non-code review | **OPEN / STALE-DRAFT**; Maintainer xử lý refresh/review asset. Chỉ UI integration code mới chuyển sang code packet. |

## B. Trạng thái Reconcile PR & Issue cũ (Không merge lại, đóng dưới dạng superseded)

| PR / Issue | Module | Trạng thái đối soát so với `main` (`d0066be3`) | Quyết định điều phối |
|---|---|---|---|
| **PR #57** | T08 shopping | `shopping.ts` và test trên PR #57 giống **byte-for-byte** với bản trên `main`; nhánh cũ lệch 55+ commit. | **CLOSED / SUPERSEDED** ngày 2026-09-25, không merge lại. |
| **PR #42** | T12 Menu design | Thiết kế cũ không còn là merge candidate sau khi code UI đã tích hợp trên `main`; acceptance còn lại chuyển sang audit/browser QA. | **CLOSED / SUPERSEDED** ngày 2026-09-25, không merge. |
| **PR #53** | T11 Wiki design | Recipe wiki shell đã tích hợp trên `main`; public vẫn 0 recipe và source publication metadata chưa mở. | **CLOSED / SUPERSEDED** ngày 2026-09-25, không merge. |
| **PR #54** | T13 Checklist design | Checklist/group-sharing code đã tích hợp trên `main`; durable checklist/receipt persistence vẫn là ADR riêng. | **CLOSED / SUPERSEDED** ngày 2026-09-25, không merge. |
| **PR #52** | T14 browser QA checklist | Historical evidence vẫn có giá trị nhưng baseline cũ. | **CLOSED / SUPERSEDED**; không merge. Live T14 work tiếp tục ở Issue #45 từ current main. |
| **PR #64** | ASSET-01 icon nguyên liệu | Nhánh `feat/ASSET-01-ingredient-icons` chứa SVG icons nhưng lệch 60+ commit so với `main`. | **REBASE / FRESH PR**. Cần rebase sạch trên `main`, kiểm tra accessibility, sprite SVG light/dark mode trước khi tích hợp vào UI. |

## C. Thứ tự ưu tiên thực thi — WEB-MVP-CLOSURE-20260928

- [x] **C0: Merge AGY-CODE-FINAL #77/#78** — merge `d0066be3`, post-main CI #250 SUCCESS; code scope closed.
- [x] **C0: Reconcile backlog engineering cũ** — Issues #38/#39/#43/#44/#46/#47/#51 đóng completed/superseded; PR #74 đóng superseded, không merge board cũ.
- [ ] **C1: Governance truthfulness (#79/#80)** — merge README/board/stage packets; không claim Web MVP/release complete.
- [ ] **C2: Code technical closure** — CODE-01 PWA is **review / changes_requested** at PR #84 (`1c15035c`), follow-up `CODE_01_PWA_OFFLINE_R1_20260928.md`; remaining CODE-02/03/04/defect work stays in `CODE_TASKS_WEB_MVP_CLOSURE_20260928.md`.
- [ ] **C3: T14 real-browser QA (#45)** — Chrome + Firefox khi khả dụng, desktop 1280 + mobile 360, IndexedDB, import/export, deep-link/back-forward/404/share, keyboard/focus, offline/PWA, Research Lab gating; PASS/FAIL/NOT_RUN có browser/version/SHA thật.
- [ ] **C4: Content evidence & normalization (#72/#12/#3/#4)** — **Maintainer trực tiếp thực hiện** source audit, provenance, normalization và QA ledger. Batch 1 #01/#02/#19 trước; physical P/M evidence phải do người thật thực hiện. 30 recipe vẫn HOLD cho tới khi đạt gate riêng từng món.
- [ ] **C5: Trusted publication / #62** — Maintainer chuẩn bị/kiểm candidate content + evidence; Owner approval cuối trước manifest allowlist. `approvedCount=0` là trạng thái hợp lệ và public phải safe-empty.
- [ ] **C6: Ingredient icons #63/#64** — Maintainer xử lý asset review/refresh non-code; chỉ phần UI/code integration mới giao qua Markdown code packet.
- [ ] **C7: Release Candidate** — CI + dist audit + T14 + content/publication + SEO/PWA + deployed SHA/deep-link rewrite đều có evidence. Production deploy/release chỉ sau quyết định Owner cuối cùng.

---
**Báo cáo theo phiên:** `task | status | owner | branch/PR/full SHA | files | tests/official exact-head CI + post-main CI nếu merge | blockers | next action`. `done` chỉ khi acceptance đúng scope đã đạt; green CI không thay thế browser/content/rights/release evidence.

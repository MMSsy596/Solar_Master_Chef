# WEB-MVP-CLOSURE-20260928 — Stage charter

Baseline: `main@d0066be3421d7a4af161a1a18c77bacc3838c635`  
Evidence: post-main CI #250 / run `36378302695` SUCCESS.  
Tracking issue: #80.

## 1. Mục tiêu

Đóng Web MVP theo đúng acceptance thật, không đồng nhất “code đã merge” với “MVP/release đã hoàn tất”. Stage này tập trung vào: governance truthfulness, T14 browser QA, content/evidence QA, trusted publication, SEO/PWA/release bundle và asset integration.

## 2. Vai trò

| Vai trò | Owner stage này | Phạm vi |
|---|---|---|
| Project Owner authority | Người dùng | Scope lớn, chi phí, secret/quyền, production publication/deploy cuối cùng |
| Operational Owner delegate / Maintainer | ChatGPT maintainer hiện tại | Kiến trúc, board/README, issue/PR triage, review, conflict, acceptance, release gate |
| Research audit | ChatGPT maintainer hiện tại | Kiểm nguồn công khai, đối chiếu claim/conflict, ghi uncertainty; không giả cook-test |
| QA coordination | ChatGPT maintainer hiện tại | Test plan, review evidence, defect triage; browser PASS chỉ khi có execution thật |
| Content/data implementation | AGY | `content/**`, canonical ingredient/source provenance, candidate recipe/publication artifacts theo packet |
| Code/test/build implementation | Codex | `src/**`, `tests/**`, scripts/build/CI/PWA/SEO/UI integration theo packet |
| Physical cook-test / measurement | Người thật được ghi danh | S/P/M evidence #72; AI không được đứng tên |

Một file chỉ có một owner tại một thời điểm. AGY và Codex không tự sửa `docs/task-board.md`, `README.md`, decisions/ADR hoặc task packet.

## 3. Workstreams

### G0 — Governance truthfulness
Owner: Maintainer.  
Sửa README/board theo main hiện tại, đóng/supersede artifact cũ, không overclaim Web MVP/release.

### G1 — T14 browser QA
Owner acceptance: Maintainer.  
PR #52 là tài liệu cũ, không merge nguyên trạng. Test trên build từ fresh main: Chrome + Firefox khi có thể, desktop 1280px + mobile 360px, keyboard/focus/overflow, IndexedDB, import/export, deep-link/back-forward/404/share, PWA/offline, Research Lab gating, public safe-empty. Kết quả phải là PASS/FAIL/NOT_RUN có browser/version/SHA. Defect code giao Codex.

### G2 — Content & evidence
Owner audit: Maintainer. Data implementation: AGY.  
Ưu tiên #01/#02/#19 theo #72; S/P/M tách riêng. Không có bằng chứng thì HOLD. Automation chỉ thu thập/synthesize evidence, không tự ký verified.

### G3 — Technical closure
Owner implementation: Codex.  
Đóng các gap code có thật: service worker/offline behavior, basic SEO chỉ cho public-approved recipe, T14 automation/harness nếu cần, asset integration sau gate #64, bug phát hiện từ browser QA. Không tự thêm feature phase 2.

### G4 — Trusted publication & release
Owner acceptance: Maintainer + human Owner authority.  
AGY chỉ chuẩn bị candidate data/manifest. Chỉ recipe có QA + rights + Owner approval hợp lệ mới được allowlist. Zero-approved phải safe-empty. Production deploy/rewrite/deployed SHA là gate riêng.

## 4. Exit gate

Stage chỉ được đề nghị DONE khi:
1. README + board truthful và merged.
2. Code task packet Codex đã merge với exact-head + post-main CI xanh.
3. T14 canonical cases có evidence thật hoặc Owner ghi risk disposition rõ ràng.
4. Batch content được QA theo evidence; không nâng unresolved recipe.
5. Publication manifest chỉ chứa approved entries; dist audit không leak HOLD/private/source dump.
6. Basic SEO/PWA đáp ứng acceptance và browser evidence.
7. Deployed production SHA/rewrite được xác minh và Owner phê duyệt release.

## 5. Báo cáo bắt buộc

`task | status | owner | branch/PR/full SHA | files | tests/evidence | blockers | next action`.

Không tuyên bố đã ping/đánh thức AGY/Codex. Task packet trên GitHub là nguồn bàn giao; agent phải tự đọc khi được người dùng mở/chỉ định.

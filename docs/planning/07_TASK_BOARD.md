# 07 — TASK BOARD / BASELINE

Updated: 2026-09-20, bản kế hoạch, chưa đồng bộ Git. `0/19 tasks done` tính T00–T18; không coi tài liệu lập kế hoạch là hoàn thành task lập trình. `repo`: chưa cung cấp; `AGY`: chưa dispatch; `Codex`: chưa dispatch; `CI`: chưa chạy; `deploy`: chưa chạy.

| ID | Milestone | Owner | Dependency | Status | Evidence/PR |
|---|---|---|---|---|---|
| T00 | Chốt scope, quyết định | ChatGPT draft + User approve | — | not_started | Chờ duyệt đề xuất |
| T01 | Repo + scaffold + CI | Codex | T00 | not_started | — |
| T02 | Schema/contracts v1 | Codex + ChatGPT reviewer | T01 | not_started | — |
| T03 | Canonical ingredient catalog | AGY | T02 | not_started | — |
| T04 | 30 recipe verified, batches | AGY | T02/T03 | not_started | — |
| T05 | Unit/recipe scale engine | Codex | T02 | not_started | — |
| T06 | Inventory allocation engine | Codex | T05 | not_started | — |
| T07 | Recommendation engine | Codex | T03/T04 sample/T05 | not_started | — |
| T08 | Shopping aggregator | Codex | T03/T06 | not_started | — |
| T09 | Cooking DAG scheduler | Codex | T04 sample | not_started | — |
| T10 | IndexedDB + export/import | Codex | T02 | not_started | — |
| T11 | Wiki + finder UI | Codex | T04 sample/T07 | not_started | — |
| T12 | Menu + confirm UI | Codex | T05/T06/T10 | not_started | — |
| T13 | Shopping + cooking UI | Codex | T08/T09/T10 | not_started | — |
| T14 | QA + release | Codex fixes/ChatGPT review/User release | T03–T13 | not_started | — |
| T15 | Auth/permissions (later) | Unassigned | MVP | not_started | Separate spec |
| T16 | Group purchase/events (later) | Unassigned | T15 | not_started | Separate spec |
| T17 | Public reviews/moderation (later) | Unassigned | T15 | not_started | Separate spec |
| T18 | PWA/Android (later) | Unassigned | MVP | not_started | Separate spec |

## Cách cập nhật
- Đang làm: gắn tên branch + commit thực; nếu branch không tồn tại, giữ not_started.
- Review: gắn PR, commit, log CI, số acceptance cases pass; link có thể mở.
- Done: PR merged main + acceptance reviewer chấp thuận + CI xanh, ngày cập nhật ISO-8601.
- Blocked: ghi chính xác vấn đề và owner cần quyết; không chuyển trạng thái ngầm.
- Đo MVP tiến độ riêng T00–T14: `done / 15`; không gộp deferred features vào phần trăm MVP.
- Cập nhật ngay trong PR/merge; bản tóm tắt báo chủ dự án theo phiên làm việc hoặc khi hỏi, không tự hứa thông báo nền.

## First handoff
1. Chủ dự án xác nhận kiến trúc/contract và đặt tên repo.
2. Maintainer khởi tạo Git, cấp quyền tối thiểu, copy `docs/`, lập issue T01/T02.
3. Codex làm T01/T02; AGY đọc playbook và chuẩn bị source register bản nháp song song; ChatGPT review PR/schema nếu có diff hoặc quyền GitHub.
4. Khi CI + schema v1 được duyệt, AGY mở PR ingredient/recipe batches; Codex triển khai engine độc lập bằng fixtures; liên tục kiểm tra contract.

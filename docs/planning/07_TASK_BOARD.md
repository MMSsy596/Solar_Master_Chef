# 07 — TASK BOARD / HISTORICAL BASELINE

> Đây là snapshot lịch sử trong ZIP lập ngày 2026-09-20, **KHÔNG phải trạng thái GitHub hiện tại**. Xem `docs/task-board.md` và issues/PR để biết tiến độ mới nhất. Lúc bàn giao ban đầu: `0/19` công việc hoàn thành; repo và agent chưa được đồng bộ theo nhận thức của phiên soạn tài liệu. Tình trạng GitHub đã thay đổi sau đó.

| ID | Milestone | Owner | Dependency | Baseline lúc lập ZIP |
|---|---|---|---|---|
| T00 | Chốt scope và quyết định | ChatGPT draft + User approve | — | not_started |
| T01 | Repo + scaffold + CI | Codex | T00 | not_started |
| T02 | Schema/contracts v1 | Codex + ChatGPT reviewer | T01 | not_started |
| T03 | Canonical ingredient catalog | AGY | T02 | not_started |
| T04 | 30 verified recipes theo batch | AGY | T02/T03 | not_started |
| T05 | Unit/recipe scaling | Codex | T02 | not_started |
| T06 | Inventory allocation | Codex | T05 | not_started |
| T07 | Recommendation | Codex | T03/T04 sample/T05 | not_started |
| T08 | Shopping aggregation | Codex | T03/T06 | not_started |
| T09 | Cooking DAG scheduler | Codex | T04 sample | not_started |
| T10 | IndexedDB/export/import | Codex | T02 | not_started |
| T11 | Wiki/finder UI | Codex | T04 sample/T07 | not_started |
| T12 | Menu/confirmation UI | Codex | T05/T06/T10 | not_started |
| T13 | Shopping/cooking UI | Codex | T08/T09/T10 | not_started |
| T14 | QA/release | Codex/ChatGPT/Owner | T03–T13 | not_started |
| T15 | Auth permissions (later) | Unassigned | MVP | deferred |
| T16 | Group purchase/events (later) | Unassigned | T15 | deferred |
| T17 | Public reviews/moderation (later) | Unassigned | T15 | deferred |
| T18 | PWA/Android (later) | Unassigned | MVP | deferred |

Định nghĩa: `in_progress` cần branch/commit; `review` cần PR/diff/test log; `done` chỉ khi merge + nghiệm thu + CI; `blocked` phải ghi chính xác lý do/owner. Chỉ số MVP có mẫu số 15 (T00–T14), không gộp T15–T18. Các giả định “chưa có repository/agent” từ snapshot này đã lỗi thời; không dùng để thay thế dữ liệu thực tế trên GitHub.
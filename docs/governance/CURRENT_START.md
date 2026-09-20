# Solar Master Chef — hướng dẫn hiện hành và đối chiếu T00

> Cập nhật hồ sơ: 2026-09-20. Đây là hướng dẫn điều hướng, **không phải ảnh chụp trạng thái bất biến**. Trước mỗi task phải kiểm tra GitHub `main`, Issue/PR/HEAD/CI thật. Nguồn quy tắc: [`AGENTS.md`](../../AGENTS.md). Nguồn trạng thái: [`docs/task-board.md`](../task-board.md). Nguồn quyết định đề xuất: [`docs/decisions.md`](../decisions.md). Không đọc các tài liệu kế hoạch lịch sử để suy ra tiến độ hiện tại.

## Bắt đầu cho mọi chat / local agent

1. Xác minh remote là `MMSsy596/Solar_Master_Chef`, `git status` và nhánh/commit `origin/main`. Nếu worktree bẩn, không switch/pull/rebase/reset tự động; dùng worktree riêng theo [`WORKFLOW.md`](../local-agents/WORKFLOW.md).
2. Đọc `AGENTS.md`, [`README.md`](../../README.md), decisions, task board, các [`docs/planning/`](../planning/) có liên quan; đối chiếu Issue, PR và CI mới nhất của task. Phân biệt `draft`, `merged`, `researched`, `verified`, `published`.
3. Mỗi task có một owner, một nhánh/PR, chỉ sửa file được giao. Codex sở hữu code/schema/CI; AGY nghiên cứu từ điển và chỉ ghi `content/` sau T02 schema merge; A/B/C chỉ sửa batch Markdown; Maintainer quản lý governance/board/conflict. Không merge trực tiếp hoặc tuyên bố đã liên lạc chat khác từ Issue comment.
4. PR code: kiểm thử install/audit/typecheck/lint/test/build theo script thực và CI trên HEAD. PR dữ liệu: nguồn, license, an toàn, dị ứng, đơn vị/suất/yield và validator; không suy diễn `verified` từ schema pass. Thiếu bằng chứng thì ghi unknown/blocked.

## Tình trạng xác nhận tại thời điểm viết — phải kiểm tra lại

- T01 [PR #6](https://github.com/MMSsy596/Solar_Master_Chef/pull/6) merge `f75d81d4`; quy chế [#11](https://github.com/MMSsy596/Solar_Master_Chef/pull/11) merge `5e9cb6d7`; board [#13](https://github.com/MMSsy596/Solar_Master_Chef/pull/13) merge `6cd5ad88`. CI sau #13: [run 35513658615](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35513658615) success. Không có deployment hay T02/schema frozen được xác nhận từ các merge này.
- Codex nhận [T02 issue #2](https://github.com/MMSsy596/Solar_Master_Chef/issues/2): branch mới từ main, schema/types/validator/fixtures/tests, review rồi merge mới freeze; AGY tham gia phản biện.
- AGY [issue #3](https://github.com/MMSsy596/Solar_Master_Chef/issues/3), nghiên cứu [PR #5](https://github.com/MMSsy596/Solar_Master_Chef/pull/5); batch A/B/C lần lượt [#7](https://github.com/MMSsy596/Solar_Master_Chef/pull/7), [#10](https://github.com/MMSsy596/Solar_Master_Chef/pull/10), [#9](https://github.com/MMSsy596/Solar_Master_Chef/pull/9), đều là draft nghiên cứu. Theo báo cáo AGY: 30 hồ sơ, 7 blocked, 23 cần review, 0 verified/published; 6 URL chỉ có trích đoạn chứ chưa xác nhận toàn trang. QA độc lập giao trên [issue #12](https://github.com/MMSsy596/Solar_Master_Chef/issues/12); tạo issue không tự kích hoạt chat mới.
- `main` tại lần kiểm tra trước chưa bật branch protection; Chủ dự án cần cấu hình yêu cầu PR/CI và chính sách reviewer phù hợp. Không coi lời khuyên này là bằng chứng đã cấu hình.

## Đối chiếu PR #8 (DOC-R01 / issue #14)

PR [#8](https://github.com/MMSsy596/Solar_Master_Chef/pull/8) tạo từ bootstrap trước khi #6/#11/#13 merge, do đó không được merge toàn bộ. Bảng sau nêu từng file để không bỏ sót nội dung riêng:

| Tệp trong #8 | Phương án bảo tồn/tích hợp |
|---|---|
| `START_HERE.md` | Có điều hướng hữu ích nhưng tình trạng T01 và batch đã lỗi thời; thay bằng hướng dẫn hiện hành này, không thêm root start thứ hai cạnh `docs/handoff/START_HERE.md` lịch sử. |
| `docs/decisions.md` | Cùng tám baseline ADR; nội dung gate T02 và giới hạn deploy/rights/unknown đã được phản ánh tại main AGENTS, decisions và hướng dẫn này. Không ghi đè baseline đang dùng. |
| `docs/planning/01_PROJECT_CONTEXT.md` | Bổ sung ghi chú rằng “chưa có repo” là lịch sử; chính sách hiện hành đã ghi ở đoạn mở đầu tài liệu này. Giữ bản gốc để truy vết. |
| `docs/planning/02_ARCHITECTURE_CONTRACTS.md` | Blob SHA trong #8 trùng main; đã bảo tồn nguyên bản. |
| `docs/planning/03_DATA_PLAYBOOK.md` | Blob SHA trong #8 trùng main; đã bảo tồn nguyên bản. |
| `docs/planning/04_EXECUTION_PLAN.md` | Blob SHA trong #8 trùng main; đã bảo tồn nguyên bản. |
| `docs/planning/05_AGENT_OPERATIONS.md` | Bản #8 sửa trạng thái repo/quyền/Git owner; quy tắc mới hơn được ban hành tại `AGENTS.md`, `docs/local-agents/` và hướng dẫn này; không rewrite lịch sử. |
| `docs/planning/06_TEST_CASES.md` | Blob SHA khác nhưng nội dung kịch bản Q01–Q34 đã đối chiếu không thấy thay đổi nghiệp vụ; giữ bản main và không khẳng định byte-identical. |
| `docs/planning/07_TASK_BOARD.md` | #8 gắn nhãn historical; áp dụng điều hướng ở tài liệu này và `docs/task-board.md` đã có cập nhật #13. Không tạo competing board. |
| `docs/planning/08_SOURCES_DECISIONS.md` | #8 bỏ việc coi con số quota/giá cũ là đã xác minh; áp dụng quy tắc thận trọng bên dưới; không khẳng định quota theo mốc 2026 nếu chưa tra lại nhà cung cấp. |
| `docs/planning/09_RECIPE_BACKLOG.md` | Blob SHA trong #8 trùng main; đã bảo tồn nguyên bản. |
| `docs/planning/README.md` | Bản #8 có điều hướng sửa tình trạng Git, historical board, dataset chưa verified; chuyển thành hướng dẫn hiện hành này và giữ README lịch sử. |
| `docs/task-board.md` | Bảng #8 đã lỗi thời. Bản #13 trên main ghi merge/CI/tác vụ thực, phải giữ; không chép bảng cũ đè lên. |

**Reference/rights gate:** Những URL tham khảo Cloudflare Pages/D1, Google Drive API, MDN IndexedDB, USDA/FSIS và bản quyền trong [`08_SOURCES_DECISIONS.md`](../planning/08_SOURCES_DECISIONS.md) là đầu mối tra cứu, không phải cam kết quota/giá hiện tại, quyền tái bản công thức, hay nhiệt độ áp dụng cho mọi món. Trước deploy/thiết kế phí phải xem tài liệu nhà cung cấp mới nhất; trước xuất bản món cần URL nguồn trực tiếp, kiểm tra độc lập và quyền nội dung/ảnh thực. Không sao chép ảnh hay tuyên bố an toàn từ một snippet.

**Định nghĩa chuyển giao:** nghiên cứu Markdown có thể merge như tài liệu tham khảo *khi review cho phép*, nhưng vẫn `research_only`; chỉ content đã được kiểm nguồn/quyền/an toàn, qua validator và reviewer mới có thể mang trạng thái `verified`. `done` cho task yêu cầu merge + acceptance; không dùng `OK` từ chat thay GitHub.
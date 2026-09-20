# Solar Master Chef — bộ bàn giao kế hoạch

Ngày lập kế hoạch: 2026-09-20. Trạng thái tài liệu: **đề xuất thiết kế, chưa phải contract đã freeze hoặc ứng dụng đã phát hành**. Những ghi chú trong ZIP gốc nói chưa có repo/không có quyền Git đã lỗi thời; xem `START_HERE.md` và `docs/task-board.md` để biết snapshot GitHub gần nhất, đối chiếu refs/PR/CI trực tiếp khi bắt đầu việc.

## Đọc theo thứ tự

1. `01_PROJECT_CONTEXT.md`: mục tiêu, MVP, luồng người dùng, quyết định mặc định.
2. `02_ARCHITECTURE_CONTRACTS.md`: kiến trúc, dữ liệu, giao diện lõi và bất biến định lượng.
3. `03_DATA_PLAYBOOK.md`: quy trình nghiên cứu, nguồn, kiểm chứng, an toàn, bản quyền.
4. `04_EXECUTION_PLAN.md`: task T00–T18, chủ sở hữu, dependency và DoD.
5. `05_AGENT_OPERATIONS.md`: phối hợp AGY/Codex/ChatGPT, Git, conflict và báo cáo.
6. `06_TEST_CASES.md`: Q01–Q34 regression, G01–G06 hậu MVP và quality gates.
7. `07_TASK_BOARD.md`: baseline lịch sử; **dùng `../task-board.md` cho tiến độ thực tế**.
8. `08_SOURCES_DECISIONS.md`: nguồn tham chiếu cần kiểm tra hạn mức/giá lại lúc dùng; ADR chỉ đề xuất.
9. `09_RECIPE_BACKLOG.md`: 30 món ứng viên, không có món verified theo danh sách này.

Hành động tiếp theo: review quyết định T00, scaffold/CI T01, contract T02; song song có thể nghiên cứu nguyên liệu/công thức nháp nhưng chờ T02 và QA trước khi xuất bản JSON. Không cần backend khi MVP chỉ dành cho cá nhân, nếu chuyển sang nhóm đồng thời phải thiết kế lại persistence/backend.

## MVP chỉ nghiệm thu khi

Có ít nhất 30 công thức đã kiểm duyệt, định lượng và nguồn phù hợp; finder theo nguyên liệu/bữa/suất/thời gian/dụng cụ/dị ứng; lượng đủ/thiếu/chưa rõ; chọn đa món không trừ tồn kho hai lần; điều chỉnh khẩu phần có kiểm tra gia vị và thời gian; hai danh sách nguyên liệu từng món và mua tổng; lịch nấu an toàn theo phụ thuộc; lưu/khôi phục/export/import trên cùng trình duyệt; test nghiệp vụ, UI và build được chứng minh, không phát hành recipe thiếu dữ liệu.

Dữ liệu test fixture không phải hướng dẫn nấu đã xác minh. Công thức chưa được reviewer chấp thuận giữ `draft` dù PR đã tạo hoặc CI xanh.
# Cooking Wiki — bộ bàn giao kế hoạch

Ngày lập: 2026-09-20. Trạng thái: **đề xuất thiết kế để chủ dự án duyệt; chưa có repository, chưa lập trình, chưa giao việc hoặc đồng bộ Git**.

## Đọc theo thứ tự
1. `01_PROJECT_CONTEXT.md`: mục tiêu, phạm vi, luồng người dùng, quyết định mặc định.
2. `02_ARCHITECTURE_CONTRACTS.md`: kiến trúc, dữ liệu, giao diện lõi, nguyên tắc định lượng.
3. `03_DATA_PLAYBOOK.md`: thu thập công thức, nguồn, kiểm chứng và an toàn thực phẩm.
4. `04_EXECUTION_PLAN.md`: thứ tự công việc nhỏ, người phụ trách, phụ thuộc và nghiệm thu.
5. `05_AGENT_OPERATIONS.md`: quy tắc AGY, Codex, ChatGPT, Git, conflict, báo cáo, prompt bàn giao.
6. `06_TEST_CASES.md`: các kịch bản cần chạy trước khi chấp nhận MVP.
7. `07_TASK_BOARD.md`: bảng theo dõi trạng thái ban đầu và quy trình cập nhật.
8. `08_SOURCES_DECISIONS.md`: nguồn kỹ thuật và nhật ký quyết định.
9. `09_RECIPE_BACKLOG.md`: 30 món ứng viên cho AGY nghiên cứu, chưa có công thức verified.

**Hành động đầu tiên:** chủ dự án xác nhận thiết kế; tạo repo và cấp quyền cho các agent theo nguyên tắc tối thiểu; sau đó Codex tạo bộ khung + contract trong PR đầu tiên. Không cần triển khai backend để chứng minh MVP.

## MVP đạt yêu cầu khi
- Có **ít nhất 30 công thức đã qua kiểm duyệt**, dữ liệu có nguồn và định lượng sử dụng được; ưu tiên độ đúng thay vì số lượng.
- Tìm món theo nguyên liệu, nhóm bữa, khẩu phần, thời gian, dụng cụ, hạn chế ăn uống; phân biệt đủ / thiếu / chưa rõ số lượng.
- Thêm nhiều món và xác nhận phân bổ cùng một nguyên liệu mà không trừ đôi.
- Quy đổi lượng và tăng/giảm khẩu phần trong khoảng an toàn, cảnh báo gia vị và thời gian nấu không tuyến tính.
- Hiển thị nguyên liệu theo món và danh sách mua hàng tổng, có chênh lệch mua thêm, nhóm hàng, lựa chọn chất lượng.
- Hướng dẫn sơ chế/nấu theo thứ tự phụ thuộc; không vi phạm nguyên tắc an toàn thực phẩm đã được kiểm duyệt.
- Người dùng lưu, khôi phục, xuất/nhập phiên nấu trên cùng trình duyệt; không quảng cáo đồng bộ nhóm khi chưa có backend.
- Bộ test nghiệp vụ và smoke test trình duyệt chạy thành công; công thức thiếu thông tin không được xuất bản.

Các công thức hay số lượng trong test fixture là dữ liệu thử, KHÔNG phải hướng dẫn nấu đã xác minh.

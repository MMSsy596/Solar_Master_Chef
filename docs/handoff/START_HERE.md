# Solar Master Chef — handoff triển khai (2026-09-20)

Repository đích: https://github.com/MMSsy596/Solar_Master_Chef

## Trạng thái kiểm chứng
- Đã đọc và đóng gói bộ kế hoạch 10 tệp tại `docs/planning/` và tạo prompt giao việc.
- Kết nối GitHub của ChatGPT xem được `MMSsy596/Solar_Project` nhưng khi truy cập `MMSsy596/Solar_Master_Chef` trả về 404; CHƯA ghi bất cứ thay đổi nào lên repo đích.
- GitHub App installation của `MMSsy596` đang ở `repository_selection=selected`. Cần bổ sung đúng repo đích trong https://github.com/settings/installations/116289590.
- Chưa xác nhận repo mới có file/branch/issue hay không, chưa chạy test/CI, chưa có công thức đã kiểm duyệt, chưa giao việc tự động cho agent khác.
- Các dòng trạng thái cũ trong tài liệu gốc (`README.md`, `05_AGENT_OPERATIONS.md`, `07_TASK_BOARD.md`) phản ánh thời điểm soạn bản đầu khi chưa có URL repo; áp dụng trạng thái mới ở tệp này và `docs/task-board.md`.

## Cách bắt đầu ngay, không chờ GitHub
1. Mở chat tên **SMC-RESEARCH-A | Bữa sáng & món nhanh**, dán `prompts/03_RESEARCH_A.md`.
2. Mở chat tên **SMC-RESEARCH-B | Món chính & món canh**, dán `prompts/04_RESEARCH_B.md`.
3. Mở chat tên **SMC-RESEARCH-C | Món phụ & đồ uống**, dán `prompts/05_RESEARCH_C.md`.
4. Giao AGY `prompts/02_AGY_DATA_LEAD.md` để tổng hợp nguồn/ID, kiểm tra trùng, KHÔNG gắn verified trước contract/QA.
5. Sau khi repo có quyền, giao Codex `prompts/01_CODEX_FOUNDATION.md` thực hiện T01-T02 qua PR; muốn review PR thì dùng `prompts/06_REVIEW_QA.md` ở chat ChatGPT riêng.

**Một chủ sở hữu/nhánh/PR trên mỗi thay đổi.** Chat research sở hữu `docs/research/batch-[A/B/C].md` trên branch `research/batch-[a/b/c]`, không chạm `content/`, `src/`, `schemas/`, `docs/task-board.md`; AGY sở hữu `content/` sau khi contract v1 được review; Codex sở hữu `src/`, `schemas/`, `tests/`, setup và CI. Maintainer tích hợp cập nhật `docs/task-board.md` từ PR/CI thực, không đo phần trăm cảm tính.

## Tình huống phải báo chủ dự án
Không có quyền repo; nguồn công thức thiếu quyền; thông tin an toàn mâu thuẫn; thay đổi schema phá vỡ dữ liệu; chi phí hoặc quyền truy cập mới. Lỗi nhỏ trong phạm vi task thì agent tự kiểm tra và sửa. Không hứa ping hay đồng bộ nền giữa các cuộc chat.

## Definition of done
- **Research:** có bảng nguồn thực/cụ thể/đã kiểm tra, phát hiện chưa rõ; chưa tính là T04 hoàn thành.
- **Code:** PR có diff, test thực tế và CI xanh; chưa đánh dấu `done` trước merge + nghiệm thu.
- **Recipe:** schema pass, đủ nguồn/copyright/an toàn, reviewer định danh và approve. ChatGPT không tự chứng nhận an toàn thực phẩm bằng suy luận.

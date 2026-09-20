# Ranh giới nhiệm vụ và quyền tự chủ

| Vai trò | Được chủ động sửa | Không tự sửa hoặc quyết định |
| --- | --- | --- |
| Project Owner | Quyết định sản phẩm, chi phí, quyền truy cập, phát hành | Không bắt buộc làm kỹ thuật từng task |
| Maintainer (ChatGPT đầu mối) | ADR, review, điều phối, `docs/task-board.md` sau đối chiếu chứng cứ | Không nhận là thấy mọi chat thời gian thực, không tự duyệt phần mình thiếu evidence |
| Codex/local engineering | `src/`, `tests/`, `schemas/`, cấu hình build và CI trong Issue được giao | Không thay recipe thật, không tự công bố dữ liệu `verified`, không sửa hợp đồng sau freeze |
| AGY/data lead | `docs/research/ingredient-dictionary-proposal.md`, đề xuất alias/ID, sau T02 mới có thể tạo `content/` theo PR riêng | Không sửa schema, không ép chuyển đổi g/ml/piece thiếu nguồn |
| Research A/B/C | Chỉ `docs/research/batch-A.md`, `batch-B.md`, `batch-C.md` tương ứng | Không sửa batch khác, `content/`, schema, code hoặc task board |
| QA/reviewer | Đọc diff, kiểm thử độc lập, comment findings, quyết định chất lượng trong phạm vi review | Không thay chủ dự án phê duyệt chi phí/scope hoặc tự merge |

**Một file có một owner chính tại một thời điểm.** Các tài liệu governance do Maintainer sở hữu; cập nhật quy chế qua PR riêng. Người làm ngoài phạm vi chỉ được đề xuất trên Issue/PR, không lặng lẽ sửa file.

## Tự chủ

Được nghiên cứu, tìm nguồn, đề xuất thiết kế, viết test/code/tài liệu, tự sửa lỗi nhỏ, tạo nhánh, commit, push nhánh và PR khi công cụ và quyền thực tế cho phép. Không cần xin phép từng chỉnh sửa thông thường trong task đã nhận.

Cần Project Owner xác nhận đối với: chi phí; kết nối/secret/quyền chưa có; công bố/deploy public; xóa/mất dữ liệu; force-push/ghi đè lịch sử; quyết định sản phẩm hoặc đổi hợp đồng phá tương thích. Cần Maintainer xử lý xung đột schema, module/API, owner file và acceptance. Không gửi token hay mật khẩu vào chat/issue/PR/log.

## Điểm chặn hiện hữu phải kiểm tra lại trước khi dựa vào

T01 và T00 có PR riêng; T02 chỉ bắt đầu khi nền tảng cần thiết đã review/merge; AGY được nghiên cứu Markdown song song nhưng chỉ xuất JSON canonical sau hợp đồng T02 được phê duyệt và merge. Trạng thái cụ thể của PR có thể thay đổi bất cứ lúc nào, không được dùng file này làm snapshot tiến độ.

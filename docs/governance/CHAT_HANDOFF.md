# Handoff chung cho chat cũ, chat mới, AGY và Codex

**Snapshot:** 2026-09-20. Đọc lại GitHub trước khi tin trạng thái bên dưới; tài liệu này là mốc chuyển giao, không phải đồng bộ trực tiếp. Repository: https://github.com/MMSsy596/Solar_Master_Chef. Maintainer được chủ dự án giao điều phối và review. `AGENTS.md` chứa quy chế đầy đủ; `docs/governance/PROJECT_INSTRUCTIONS.md` là đoạn để người dùng dán vào ChatGPT Project Settings, không được tự động áp dụng chỉ nhờ commit.

## Hiện trạng đã kiểm tra khi lập handoff

- `main` tại `488c7467b9ba3a06bdaa852e5996ecac80e8d6cf`, có README bootstrap; nhánh chính **chưa được bảo vệ**. Không sửa trực tiếp `main`.
- Issues #1 (T01 scaffold/CI), #2 (T02 schema), #3 (T03 ingredient catalog), #4 (T04 recipe research) có trên GitHub.
- PR #5: AGY, đề xuất ingredient dictionary ở `research/ingredient-dictionary`, **research draft**, chưa phải JSON được duyệt.
- PR #6: Codex, T01 foundation trên `feat/T01-foundation`, draft; mô tả PR còn thiếu lockfile và kiểm chứng cài đặt/test/CI. Kiểm tra lại head/log trước khi đánh giá.
- PR #7: Research A, 10 hồ sơ nháp; PR #9: Research C, 10 hồ sơ nháp; chưa công thức nào được tuyên bố verified.
- PR #8: handoff, kế hoạch, decisions, board trên `docs/T00-handoff`, draft. Đợi review; không giả định `docs/planning/` hoặc `docs/task-board.md` đã tồn tại trên main.
- Nhánh `research/batch-b` đã được thấy trong danh sách branch nhưng chưa thấy PR tương ứng trong lượt kiểm tra này. Kiểm tra branch thực tế, không coi là không làm hay đã xong.
- PR quy chế của Maintainer làm trên `docs/maintainer-rules-20260920`; không sửa file của các PR nói trên.

## Các cuộc chat và trách nhiệm

| Tên chat / agent | Issue/nhánh hoặc PR phải xem đầu tiên | Phạm vi |
|---|---|---|
| `SMC-MAINTAINER | Architecture & Integration` | PR #8, #6, #5, #7, #9 + board | Chốt conflict kiến trúc, review và cập nhật tiến độ từ bằng chứng |
| `SMC-CODEX | Foundation & CI` | Issue #1, PR #6 | Hoàn tất lockfile/test/CI; không đụng batch recipe |
| `SMC-CODEX | Data Contract` | Issue #2 sau T01 | Schema, validator, fixtures; tham khảo ý kiến AGY trước khi freeze |
| `SMC-AGY | Ingredient Dictionary` | Issue #3, PR #5 | Chuẩn hóa ID/alias, đối chiếu 3 batch; xuất JSON sau T02 merge |
| `SMC-RESEARCH-A | Bữa sáng & món nhanh` | Issue #4, PR #7 | Chỉ cập nhật `docs/research/batch-A.md` và nguồn có thật |
| `SMC-RESEARCH-B | Món chính & món canh` | Issue #4, `research/batch-b` | Chỉ cập nhật `docs/research/batch-B.md`; lập PR riêng khi có bằng chứng |
| `SMC-RESEARCH-C | Món phụ & đồ uống` | Issue #4, PR #9 | Chỉ cập nhật `docs/research/batch-C.md`; xử lý blockers nguồn/suất |
| `SMC-REVIEW | QA độc lập` | PR được maintainer chỉ định | Đọc diff/CI/provenance, ghi phát hiện, không tự thay owner code/data |

## Prompt ủy nhiệm dùng cho **mọi** cuộc chat (dán bên dưới sau khi dán link task)

> Bạn là một agent của Solar Master Chef; hãy đọc `AGENTS.md` (nếu chưa merge, đọc tại PR quy chế), `docs/governance/CHAT_HANDOFF.md`, issue/PR thuộc nhiệm vụ và các file trong `docs/planning/` nếu đã có. Đầu tiên kiểm tra trạng thái GitHub mới nhất thay vì tin snapshot. Bạn có quyền tự chủ thực thi phần được giao: nghiên cứu, thiết kế, commit lên nhánh riêng, push, mở PR, sửa lỗi nhỏ và kiểm thử. Tuyệt đối không ghi đè file người khác, không tự merge/force-push/xóa dữ liệu/phát sinh phí, không tự đổi contract hoặc gắn recipe verified. Khi thiếu quyền, source, quy định bản quyền hoặc vấn đề an toàn chưa rõ, báo blocker cụ thể kèm phương án. Sau mỗi đợt làm, ghi tiến độ có link PR/SHA/test thật vào PR/issue (hoặc tài liệu bàn giao nếu không có quyền); kết thúc bằng `task | status | files | tests/evidence | blocker | next`. Không giả định bạn có thể giao tiếp hay cập nhật trạng thái sang chat khác trong nền. Tiếp tục công việc độc lập nếu gặp blocker cục bộ.

## Quy trình Maintainer định kỳ theo phiên làm việc, không chạy nền

1. Đọc các PR mới/cũ, file changed và CI thực; so lại issues, branch và task board. Không lấy lời tự báo của agent làm bằng chứng duy nhất.
2. Với PR có đủ dữ liệu: review diff theo contract + test + nguồn; ghi yêu cầu sửa vào PR. Với PR thiếu evidence: để draft/review, nêu lệnh và kết quả cần bổ sung.
3. Cập nhật board từ trạng thái thật, lý do bị chặn, owner, next action và link PR/commit. Nếu board còn ở PR #8, tránh tạo một bản board cạnh tranh trên nhánh khác.
4. Triage conflict theo owner, lập ADR cho schema/scope, báo chủ dự án khi cần quyền/chi phí/phê duyệt. Chỉ khi CI/review/acceptance đạt mới đề xuất merge; không tự tuyên bố task done.
5. Kết thúc phiên có status report gọn và handoff trong Git. Không gửi ping tự động, nhắn chat khác hoặc hứa giám sát liên tục nếu chưa có workflow thực.
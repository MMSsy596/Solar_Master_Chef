# Solar Master Chef — starter handoff

Bắt đầu bằng `START_HERE.md` để biết trạng thái thực và điều kiện cấp quyền GitHub. `docs/planning/` là bộ spec, roadmap, tests 10 tệp đã lập trước đây. `docs/decisions.md` là baseline cho thực thi; `docs/task-board.md` là board trạng thái trung thực (chưa được đồng bộ vào Git). `prompts/` chứa nội dung nguyên văn để giao từng chat/agent. Chỉ cập nhật `docs/task-board.md` từ evidence PR/CI; không báo task hoàn thành từ prompt hoặc artifact cục bộ.

Các prompt nghiên cứu tách batch A/B/C để ba chat có thể chạy song song mà không tranh chấp file. AGY hợp nhất thành `content/` sau khi Codex có schema đã freeze. Không đẩy source URLs giả, recipe `verified` chưa review hay bản quyền ảnh chưa được cấp phép.

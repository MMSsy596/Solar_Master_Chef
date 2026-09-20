# Mẫu bàn giao cuối phiên (dán vào Issue/PR)

```md
## Handoff — <Task ID> — <vai trò> — <YYYY-MM-DD HH:mm timezone>
- Status: not_started | in_progress | blocked | review | done
- Owner: <người/agent và phạm vi file>
- Branch: <tên nhánh thật> (hoặc `none`)
- PR / Issue: <URL thật> (hoặc `none`)
- HEAD SHA: <SHA thật> (hoặc `not pushed`)
- Files changed: <đường dẫn và mục đích>
- Evidence: <lệnh test, kết quả/exit code, CI run, nguồn dữ liệu đã kiểm tra>
- Decisions / conflicts: <ADR, file owner, phương án, việc đã thống nhất>
- Blockers: <vấn đề cụ thể, bằng chứng và tác động; `none` nếu không có>
- Requested permission / owner decision: <quyền hoặc quyết định cần cấp, không cần thì `none`>
- Next action and owner: <một hành động cụ thể + người chịu trách nhiệm>
- Unverified claims: <những điều chưa kiểm chứng, `none` nếu không có>
```

Không điền URL hoặc SHA giả. Nếu không có quyền Git, lưu handoff vào file Markdown tại nhánh local và xuất patch/ZIP cho người dùng; nêu rõ **chưa push**. Không coi tin nhắn chat là bằng chứng đã đồng bộ sang chat khác.

## Mẫu ping khi bị chặn

```md
Blocker: <đúng thao tác không thực hiện được>
Evidence: <lệnh/lỗi/URL/commit>
Impact: <task và dependency đang bị dừng>
Proposal: <phương án an toàn nhất>
Need from Owner/Maintainer: <quyền hoặc quyết định cụ thể>
Independent work continuing: <task có thể làm tiếp hoặc `none`>
```

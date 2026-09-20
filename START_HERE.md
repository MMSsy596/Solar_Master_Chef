# Solar Master Chef — START HERE

Repository duy nhất: https://github.com/MMSsy596/Solar_Master_Chef. Tài liệu nền được người dùng bàn giao ngày 2026-09-20 trong `solar-master-chef-handoff(1).zip`. Đây là PR tài liệu điều phối; không thay code và không đẩy công thức chưa kiểm duyệt.

## Trạng thái xác minh 2026-09-20

- GitHub App đã có quyền đọc/ghi repository; main đã có commit bootstrap. Hướng dẫn cũ trong ZIP về lỗi 404 hoặc repo chưa tồn tại **đã lỗi thời**.
- Có các nhánh riêng: `feat/T01-foundation` (Codex), `research/ingredient-dictionary` (AGY), `research/batch-a` (hồ sơ Batch A). Không sửa file của agent khác.
- GitHub issues: [T01 #1](https://github.com/MMSsy596/Solar_Master_Chef/issues/1), [T02 #2](https://github.com/MMSsy596/Solar_Master_Chef/issues/2), [T03 #3](https://github.com/MMSsy596/Solar_Master_Chef/issues/3), [T04 #4](https://github.com/MMSsy596/Solar_Master_Chef/issues/4).
- [Research Batch A draft PR #7](https://github.com/MMSsy596/Solar_Master_Chef/pull/7): 10 hồ sơ, 4 blockers, 0 verified; không phải dữ liệu triển khai trên web.
- Chưa có chứng cứ T01/T02 đã merge và CI xanh tại thời điểm lập hồ sơ này; không gắn done chỉ từ branch/commit. Theo dõi `docs/task-board.md`.

## Ownership và trình tự

1. Maintainer: `docs/decisions.md`, `docs/task-board.md`, `START_HERE.md`, tài liệu quản trị và issues. PR riêng `docs/T00-handoff`.
2. Codex: T01–T02 `src/`, `schemas/`, `tests/`, config, CI trên branch/PR riêng; chạy npm ci/typecheck/lint/test/build, link CI thật. Không ghi đè `content/` của AGY.
3. Research chats A/B/C: chỉ file `docs/research/batch-[A/B/C].md`, mỗi nhóm một nhánh/PR; nguồn thực, provenance, warnings, `verified=0` trước reviewer.
4. AGY: danh mục ID nguyên liệu, source register và sau T02 freeze mới hợp nhất `content/` (sau nguồn + QA).
5. Review QA: kiểm diff/schema/source/allergen/rights/an toàn; không merge mã hoặc công thức khi test/CI chưa đạt.

**MVP:** web tĩnh React/TypeScript/Vite, công thức JSON kiểm duyệt trong Git, domain engine deterministic, IndexedDB phiên cá nhân, export/import. Đồ uống là recipe tùy chọn; không auto shopping, không tự dự báo kcal. Login, chia sẻ nhóm, review cộng đồng và PWA/Android dành cho giai đoạn sau.

## Chặn và báo owner

Thiếu quyền, thay đổi phạm vi/phí, quyền ảnh, an toàn xung đột, migration phá vỡ schema => nêu cụ thể trên issue/PR. Không hứa agent tự trao đổi ngầm giữa các chat hoặc hoàn thành nền. Definition of done: task code merge + CI + nghiệm thu; research draft không là recipe verified; verified cần schema pass, nguồn/copyright/an toàn được review, reviewer có danh tính.

**Lưu ý:** bản ZIP chứa đầy đủ 10 tài liệu planning gốc; branch điều phối này đang đưa tài liệu nền và trạng thái được đối chiếu lên Git, không coi việc thiếu file nguyên văn nào là đã được chuyển. Codex phải đối chiếu ZIP gốc trước khi freeze T02.
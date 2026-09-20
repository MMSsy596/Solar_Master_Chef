# Decisions — Solar Master Chef execution baseline

Ngày cập nhật: 2026-09-20. Người dùng đã cho phép triển khai tối đa trong phạm vi tài liệu bàn giao, nhưng các quyết định kiến trúc ở đây vẫn là **baseline để review**, không phải contract đã freeze, không phải bằng chứng đã merge/kiểm thử.

| ADR | Baseline MVP | Điều kiện |
|---|---|---|
| ADR-001 | Công thức JSON quản lý trong Git, không dùng Drive làm database runtime | AGY kiểm nguồn trước khi xuất bản |
| ADR-002 | React/Vite/TypeScript, domain functions thuần | Codex sở hữu `src/` và thiết lập build |
| ADR-003 | IndexedDB và export/import JSON cho dữ liệu phiên cá nhân | Không hứa sync nhiều thiết bị hoặc lưu ẩn danh vĩnh viễn |
| ADR-004 | Khớp nguyên liệu bằng quy tắc xác định, không gọi AI ở runtime | Không tự đoán conversion/kcal/allergen |
| ADR-005 | Mục tiêu 30 món verified, nghiên cứu độc lập A/B/C | `researched` khác `verified`; chỉ sau source/QA/reviewer |
| ADR-006 | Không auth, nhóm, đánh giá công khai trong MVP | Các feature này sang phase sau, phải có backend/spec mới |
| ADR-007 | Web tĩnh trước; Cloudflare Pages là lựa chọn hosting dự kiến | Deploy chỉ khi có quyền, preview và phí được xác nhận |
| ADR-008 | Không đoán đơn vị, dưỡng chất, giá, chất lượng, bản quyền ảnh | Hiển thị `unknown` hoặc chặn nếu dữ liệu chưa đủ |

## Gate T02 trước khi AGY ghi content JSON

Codex và ChatGPT cần review JSON Schema v1, TS types, validators, fixtures, test và migration policy. Freeze chỉ sau khi PR T02 được review và merge. `selectionId` duy nhất; unknown tồn kho không bằng zero; stock/required/assigned/shortage/unknown/purchase và consumers phải đến từ cùng một allocation snapshot; không đổi g↔ml thiếu density; dị ứng strict; gia vị `review` không scale mù; đồ uống không tự thêm menu/mua sắm.

## Thay đổi quyết định

Mọi thay đổi contract cần ADR riêng, ghi ảnh hưởng tới dữ liệu/migration/CI, không âm thầm sửa schema ở PR nghiên cứu. Chủ dự án quyết định các thay đổi scope, phí, cấp quyền và UX nền tảng. Chưa có quyết định phát hành công thức nào được phê duyệt trong tài liệu này.
# Decisions — execution baseline

Updated: 2026-09-25. User yêu cầu bắt đầu việc có thể làm và giao phần của agent; đây là baseline triển khai cho các tác vụ chuẩn bị, **không phải bằng chứng đã merge/freeze contract**.

| ID | Baseline cho MVP | Owner/phạm vi |
|---|---|---|
| ADR-001 | Công thức JSON được review trong Git, không dùng Drive làm database runtime | Owner, AGY |
| ADR-002 | React/Vite/TypeScript, domain thuần dễ tái sử dụng | Codex |
| ADR-003 | IndexedDB + xuất/nhập JSON cho phiên cá nhân | Codex |
| ADR-004 | Khớp nguyên liệu bằng thuật toán xác định, không AI runtime | Codex |
| ADR-005 | 30 món verified sau QA, nghiên cứu độc lập 3 batch A/B/C | AGY + research chats |
| ADR-006 | Không login/nhóm/public rating trong MVP; sau này backend mới triển khai | Owner |
| ADR-007 | Website tĩnh trước, hosting Pages là lựa chọn triển khai dự kiến | Owner/Codex |
| ADR-008 | Không đoán đơn vị, kcal, giá, chất lượng hay quyền ảnh | Tất cả |
| ADR-009 | Measurement Policy: chuẩn hóa thìa đong tiêu chuẩn (tsp=5ml, tbsp=15ml), cấm spoon→gram khi thiếu density/SKU | Owner, Maintainer, AGY |
| ADR-010 | Serving Protocol: giữ Strict v1 hold không placeholder baseServings, mở khóa qua biên bản cook-test/editor | Owner, Maintainer, AGY |

**Contract gate T02:** Codex và ChatGPT review các type/schemas JSON v1, lockfile và test trước khi AGY tạo các recipe JSON đưa vào catalog. Research được phép diễn ra song song ở Markdown (không giả `verified`). Chuyển trạng thái `frozen` chỉ khi PR contract đã có review + merge.

**Quy tắc sửa quyết định:** mở ADR trong PR riêng, nêu tác động, migration và test; không âm thầm đổi schema giữa các batch. Chủ dự án quyết định khi có thay đổi scope, phí, quyền, UX cơ bản.

**Đặc biệt cần chốt trong T02:** `selectionId` duy nhất cho mỗi món được chọn; stock unknown khác zero; mỗi danh sách hiển thị required/allocated/shortage/unknown; nhu cầu thực khác số lượng đóng gói phải mua; không gộp hai mặt hàng thay thế thiếu quy tắc đã thẩm định; gia vị `review` không tự nhân khi scale; đồ uống không tự thêm giỏ.

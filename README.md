# Solar Master Chef

Hệ thống wiki ẩm thực và trợ lý nấu ăn tiếng Việt thông minh (Vietnamese Cooking Assistant & Recipe Wiki).
Dự án được xây dựng với kiến trúc Client-First trên nền React 19, TypeScript và Vite, tuân thủ nguyên tắc an toàn dữ liệu, tính toán xác định (deterministic) và lưu trữ cục bộ (IndexedDB).

## Tính năng code MVP đã triển khai

> **Trạng thái hiện tại:** phần lớn luồng code Web MVP đã được tích hợp và CI xác nhận, nhưng **Web MVP chưa được tuyên bố hoàn tất/phát hành**. T14 real-browser QA, kiểm duyệt 30 công thức thật, quyền sử dụng nội dung, trusted publication manifest, SEO/PWA acceptance và production release vẫn là các gate độc lập. Khi chưa có recipe được phê duyệt, public catalog tiếp tục fail-closed/safe-empty.

1. **Quản lý kho nguyên liệu & Chọn món (Menu & Pantry - T12, T06, T10):**
   - Nhập nguyên liệu tồn kho với hạn sử dụng và trạng thái an toàn.
   - Chọn nhiều món ăn, tùy chỉnh số suất ăn và tự động tính tỷ lệ nguyên liệu (scale recipe).
   - Phân bổ tồn kho logic xác định: bảo toàn dữ liệu gốc, phân định rõ số lượng thiếu/thừa.
   - Lưu trữ và phục hồi phiên làm việc tức thì bằng IndexedDB hoặc xuất/nhập tệp JSON sao lưu.

2. **Gợi ý món ăn thông minh (Smart Recommendation - T07):**
   - Đề xuất món ăn dựa trên nguyên liệu sẵn có trong kho nhằm tối ưu tồn kho và hạn sử dụng.
   - Hỗ trợ lọc theo loại bữa ăn (sáng, trưa, tối), số người và fail-closed theo tiêu chí dị ứng an toàn thực phẩm.

3. **Danh sách mua sắm & Lịch trình nấu ăn (Checklist & Schedule - T08, T09, T13):**
   - Hiển thị song song hai danh sách: nguyên liệu cần theo từng món và tổng lượng cần mua gộp theo quy cách đóng gói (pack size).
   - Checklist tương tác giúp đánh dấu khi đi chợ.
   - Lịch trình nấu ăn trực quan theo mô hình đồ thị có hướng (DAG): tự động phân bổ thứ tự sơ chế, ướp, nấu và hoàn thiện món ăn.

4. **Wiki nguyên liệu chuẩn hóa (Ingredient Wiki - T11, T03):**
   - Tra cứu nguyên liệu với đầy đủ thông tin phân loại, cảnh báo dị ứng, hướng dẫn bảo quản và liên kết nguồn gốc kiểm chứng (provenance).

> **Lưu ý an toàn thực phẩm & Bản quyền:** Theo quy chế dự án ([AGENTS.md](AGENTS.md)), toàn bộ 30 công thức nấu ăn nghiên cứu ban đầu đang được giữ ở trạng thái QA HOLD. Ứng dụng hiện sử dụng bộ 10 nguyên liệu chuẩn hóa v1 và các bộ dữ liệu synthetic fixtures để kiểm chứng thuật toán và giao diện.

## Phát triển cục bộ (Local Development)

Yêu cầu Node.js >= 22 và npm:

```bash
# Cài đặt dependencies sạch
npm ci

# Kiểm tra chất lượng mã nguồn
npm run typecheck
npm run lint
npm test

# Chạy server phát triển
npm run dev

# Đóng gói và chạy bản thử nghiệm production
npm run build
npm run preview
```


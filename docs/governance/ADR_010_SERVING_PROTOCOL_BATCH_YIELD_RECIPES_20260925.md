# ADR-010 — Serving Protocol: Quy tắc xử lý công thức nấu theo mẻ và quy trình mở khóa bằng biên bản thực nghiệm

- **Ngày phê duyệt / Thẩm quyền:** 2026-09-25, Project Owner phê duyệt chính thức (Issue #70).
- **Trạng thái:** `APPROVED / IN EFFECT` (Không phá vỡ Schema v1 hiện hành).
- **Phạm vi tác động:** `content/recipes/`, quy trình thẩm định khẩu phần của AGY, Research và QA.
- **Tài liệu đối chiếu:** `schemas/contract.schema.json`, `docs/decisions.md`, Issue #12, Issue #70.

---

## 1. Bối cảnh & Vấn đề (Context)

Nhiều công thức nấu ăn dân gian và hiện đại được phát hành dưới dạng "mẻ nấu" (*batch-yield recipes*) mà không ghi nhận số người ăn cụ thể, ví dụ:
- Công thức luộc: *"Luộc 10 quả trứng gà"* (Công thức #01).
- Công thức nấu chè / thức uống: *"Nấu 1 nồi nước chanh 1 lít"* hoặc *"1 mẻ chè đậu xanh 500g đậu"*.
- Công thức hấp củ: *"Hấp 1 xửng khoai lang vài củ"*.

Trong khi đó:
1. **Ràng buộc Schema v1:** Thuộc tính `baseServings` là một số nguyên dương bắt buộc:
   $$\text{baseServings} \in \mathbb{Z}^+, \quad \text{minServings} \le \text{baseServings} \le \text{maxServings}$$
2. **Logic nghiệp vụ Engine Scale (`scaleRecipe`):** Hệ thống tính toán định lượng dựa trên tỷ lệ thực tế:
   $$\text{scaleFactor} = \frac{\text{requestedServings}}{\text{baseServings}}$$
   Việc tùy tiện gán một số giả định (như `baseServings: 10` hay `baseServings: 5` cho mẻ 10 quả trứng) sẽ làm sai lệch hoàn toàn phép tính định lượng trong giỏ hàng và cấp phát kho khi người dùng chọn số suất ăn thực tế.

Trong các bản nháp trước đây, việc gán "suất kỹ thuật" (ví dụ: coi 10 quả trứng là 10 suất ăn, hoặc tự suy diễn 2 quả/người = 5 suất) đã bị Project Owner bác bỏ vì đây là số liệu không có chứng cứ, vi phạm nguyên tắc bảo toàn dữ liệu.

---

## 2. Quyết định (Decision — Strict v1 Hold + Reviewed Evidence Path)

Project Owner chính thức phê duyệt chính sách **Strict v1 Hold kèm đường gỡ bằng chứng nghiệm thu** với các quy định cụ thể:

### 2.1. Quy tắc bất biến Strict v1 Hold (Strict Invariant)
- **Cấm tạo file JSON khi thiếu số suất:** Mọi công thức không có số người phục vụ rõ ràng từ nguồn gốc **tuyệt đối không được phép tạo file `Recipe` JSON v1** trong `content/recipes/`.
- **Cấm placeholder servings:** Nghiêm cấm hoàn toàn việc tự gán `baseServings` kỹ thuật, tự quy ước khẩu phần (như 1 quả/người hay 2 quả/người), hoặc lấy số suất của một biến thể khác ghép vào.
- **Lưu trữ nghiên cứu:** Các công thức thiếu số suất phải được giữ nguyên vẹn ở dạng hồ sơ nghiên cứu Markdown (`dossier`) tại `docs/research/`, ở trạng thái `needs_review` hoặc `QA HOLD`.

### 2.2. Không mở rộng Schema Batch-Yield trong MVP
- Nhằm đảm bảo sự ổn định của hệ thống lõi và các module persistence/allocation đã đóng băng, **không bổ sung các trường cấu trúc mẻ nấu (`batchYield`, `batchUnit`) vào Schema v1 trong giai đoạn MVP**.
- Mọi công thức đưa vào catalog sản phẩm bắt buộc phải có số người phục vụ xác định.

### 2.3. Quy trình gỡ bỏ bằng chứng (Reviewed Evidence Path)
Một công thức mẻ nấu đang bị giữ (`HOLD`) chỉ được phép tạo file `Recipe` JSON v1 khi và chỉ khi thỏa mãn một trong hai điều kiện sau:

#### Điều kiện A — Hiệu đính chính thức từ tác giả / chủ nguồn:
Tác giả hoặc đơn vị xuất bản công thức ban hành thông tin đính chính công khai xác định rõ số người ăn cho mẻ nấu cụ thể đó.

#### Điều kiện B — Biên bản thử nghiệm bếp / hiệu đính (Cook-Test / Editorial Record):
Bếp thử nghiệm của dự án hoặc người thẩm định / biên tập viên (reviewer / editor) được định danh rõ ràng kèm vai trò cụ thể thực hiện quy trình nấu thử và thẩm định khẩu phần thực tế, lập biên bản lưu trữ tại `docs/research/` hoặc `docs/qa/` đảm bảo đủ 4 tiêu chuẩn bắt buộc:
1. **Danh tính người thực hiện / thẩm định:** Họ tên cá nhân được định danh rõ ràng kèm chức danh / vai trò cụ thể trong dự án (ví dụ: reviewer, editor ẩm thực, người nấu thử nghiệm; tuyệt đối không dùng nhãn ẩn danh hoặc chung chung như "Agent", "AI", hay "Protocol").
2. **Thời điểm thực hiện:** Ngày thẩm định chính xác (`YYYY-MM-DD`).
3. **Tiêu chí chia khẩu phần cụ thể:** Ghi rõ tiêu chí phân chia khẩu phần thực tế đã sử dụng trong thực nghiệm (ví dụ: khối lượng ăn được thực tế tính bằng gram/suất, định mức protein/năng lượng tham chiếu cụ thể kèm nguồn tài liệu dẫn chứng, hoặc số lượng thành phẩm/đĩa ăn trực tiếp cho từng người trong bữa ăn xác định; tuyệt đối không viện dẫn chung chung một "tiêu chuẩn" chưa được định nghĩa và quy chuẩn trong repo).
4. **Liên kết biến thể duy nhất:** Biên bản chỉ có hiệu lực cho đúng biến thể nguyên liệu và phương pháp chế biến của công thức đó, không áp dụng bắc cầu sang biến thể khác.

---

## 3. Hệ quả & Kế hoạch áp dụng cho Batch 1 (Application to Batch 1)

1. **Công thức #01 (`recipe-01-trung-luoc`):**
   - Nguồn Điện máy XANH chỉ ghi "cho 10 quả trứng", thiếu số người ăn.
   - Theo ADR-010, công thức #01 tiếp tục duy trì trạng thái **`dossier_ready` / QA HOLD** trong file `docs/research/p4-batch-01-content-dossier.md`.
   - Không tạo file `content/recipes/recipe-01-trung-luoc.json` cho đến khi có biên bản thử nghiệm bếp xác định số suất ăn thực tế.
2. **Các công thức có sẵn số người (#02, #19):**
   - Công thức #02 (2 người) và #19 (2 người) đã có số suất ăn xác định từ nguồn; không bị chặn bởi ADR-010 (nhưng vẫn tuân thủ các quy định về nguyên liệu và thìa gia vị theo ADR-009).
3. **Các đợt công thức tiếp theo (Wave 2+):**
   - Áp dụng triệt để ADR-010 cho các công thức cơm nguội (#06), khoai hấp (#08), nước chanh (#30) để phân loại rõ ngay từ đầu, loại bỏ hoàn toàn các lỗi workaround khẩu phần.

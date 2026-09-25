# ADR-009 — Measurement Policy: Chuẩn hóa thể tích thìa đong tiêu chuẩn và nguyên tắc cấm density conversion tùy tiện

- **Ngày phê duyệt / Thẩm quyền:** 2026-09-25, Project Owner phê duyệt chính thức (Issue #69).
- **Trạng thái:** `APPROVED / IN EFFECT` (Không phá vỡ Schema v1 hiện hành).
- **Phạm vi tác động:** `content/recipes/`, `content/ingredients/`, quy trình chuẩn hóa dữ liệu AGY và thẩm định QA.
- **Tài liệu đối chiếu:** `schemas/contract.schema.json`, `docs/decisions.md`, Issue #12, Issue #69.

---

## 1. Bối cảnh & Vấn đề (Context)

Nguồn công thức nấu ăn tiếng Việt và quốc tế thường xuyên xuất hiện các đơn vị đo lường gia vị bằng thìa:
- `tsp` (teaspoon / thìa cà phê)
- `tbsp` (tablespoon / thìa canh / muỗng canh)
- Các từ ngữ định tính: "muỗng", "thìa ăn cơm", "chút", "ít", "vừa đủ".

Trong khi đó, hợp đồng Schema v1 (`schemas/contract.schema.json`) đã được phê duyệt và đóng băng chỉ hỗ trợ danh mục 6 đơn vị xác định:
$$\text{Unit} \in \{ \text{'g'}, \text{'kg'}, \text{'ml'}, \text{'l'}, \text{'piece'}, \text{'pack'} \}$$

Trong các bản nháp trước đây, các tác tử đã sử dụng các biện pháp chắp vá không được phê duyệt:
1. **Tự ý gán khối lượng cho thể tích (Density Conversions không có bằng chứng):** Tự chuyển đổi $1/2\text{ tsp muối} \rightarrow 2.5\text{g}$, $1/4\text{ tsp MSG} \rightarrow 1\text{g}$, $1\text{ tsp hạt nêm} \rightarrow 4\text{g}$. Khối lượng thực tế của gia vị dạng hạt/tinh thể phụ thuộc chặt chẽ vào kích thước hạt, độ ẩm, độ xốp và thành phần hóa học của từng SKU cụ thể.
2. **Quy đổi thìa ăn cơm sang thể tích tiêu chuẩn:** Tự ý coi "thìa canh", "muỗng" thông thường trong sinh hoạt tương đương $15\text{ ml}$ của thìa đong tiêu chuẩn.

Các biện pháp này vi phạm trực tiếp nguyên tắc bất biến của dự án: *"Không tự suy đoán, không bịa đặt số liệu, không đoán đơn vị"* (`RULE[user_global]`, `ADR-008`).

---

## 2. Quyết định (Decision — Option B có ràng buộc)

Project Owner chính thức phê duyệt **Option B có ràng buộc** với các điều khoản thực thi cụ thể:

### 2.1. Bảo toàn Schema v1
- Không bổ sung `tsp` hay `tbsp` vào danh mục `Unit` của Schema v1 trong MVP.
- Không sửa đổi mã nguồn validator hay engine tính toán tỷ lệ (`src/domain/contract.ts`, `src/domain/scale.ts`).

### 2.2. Chuẩn hóa thể tích thìa đong tiêu chuẩn (Standard Measuring Spoon Normalization)
Cho phép quy đổi từ đơn vị thìa sang đơn vị thể tích mililít (`ml`) theo chuẩn quốc tế:
- **$1\text{ tsp} = 5\text{ ml}$**
- **$1\text{ tbsp} = 15\text{ ml}$**

**Điều kiện ràng buộc bắt buộc (Mandatory Constraints):**
1. **Ngữ cảnh dụng cụ:** Phép quy đổi chỉ được chấp nhận khi nguồn công thức nêu rõ hoặc ngữ cảnh công thức xác định việc sử dụng **bộ thìa đong tiêu chuẩn phòng bếp** (*standard measuring spoons*).
2. **Vai trò gia vị:** Tất cả các dòng nguyên liệu sử dụng đơn vị `ml` quy đổi từ thìa bắt buộc phải khai báo:
   - `role: "seasoning"`
   - `scaling: "review"`
3. **Minh bạch xuất xứ:** Hướng dẫn bước thực hiện (`instructionVi`) và ghi chú tỷ lệ (`scalingNotes`) bắt buộc phải ghi rõ định lượng thìa gốc của nguồn và quy chuẩn thể tích tương ứng (ví dụ: *"1 tsp dầu hào (~5 ml theo chuẩn thìa đong)"*).

### 2.3. Nghiêm cấm tuyệt đối quy đổi Spoon $\rightarrow$ Gram khi thiếu Density Evidence
- **Cấm tuyệt đối mọi density conversion tùy tiện:** Nghiêm cấm tự ý gán số đo `gram` cho các đơn vị thìa (`tsp`/`tbsp`) đối với các gia vị dạng bột, hạt, tinh thể khô (như muối ăn, đường, bột ngọt, hạt nêm, tiêu xay).
- **Yêu cầu bằng chứng mật độ:** Phép quy đổi thìa sang gram chỉ được phép thực hiện khi có:
  - Bằng chứng thực nghiệm cân đo mật độ được ghi nhận trong biên bản thử nghiệm bếp chính thức, HOẶC
  - Tài liệu công bố thông số khối lượng riêng chính thức từ nhà sản xuất cho đúng SKU và dạng vật lý (*form*) của sản phẩm đó.
- **Xử lý thiếu bằng chứng:** Nếu nguồn chỉ ghi `tsp`/`tbsp` cho gia vị khô mà chưa có mật độ thực tế, công thức đó **tiếp tục bị giữ ở trạng thái `HOLD` trong hồ sơ nghiên cứu Markdown**, không được phép tạo file `Recipe` JSON v1.

### 2.4. Duy trì trạng thái HOLD cho từ ngữ định tính
- Tất cả các từ ngữ không xác định được kích cỡ chuẩn: "muỗng", "thìa", "chút", "ít", "vừa đủ", "vài giọt" tiếp tục duy trì trạng thái `HOLD`.
- Nghiêm cấm tự ý ước tính số đo (ví dụ: không được tự ước tính dầu ăn "ít" thành "10–15 ml").

---

## 3. Hệ quả & Hướng dẫn phân vai (Consequences & Role Mapping)

- **Codex:** Không cần sửa schema, contract validator hay tests hiện có.
- **AGY:**
  - Áp dụng chính sách này để thẩm định danh sách nguyên liệu và gia vị trong các hồ sơ công thức Batch 1, Batch 2, Batch 3.
  - Phân loại rõ các gia vị lỏng có thể chuẩn hóa thể tích (dầu hào, nước tương, giấm, rượu nấu ăn) khi nguồn dùng thìa đong tiêu chuẩn.
- **Research / QA:**
  - Đối chiếu nguồn gốc để xác minh xem tác giả công thức có sử dụng bộ thìa đong tiêu chuẩn hay thìa gia dụng thông thường.
  - Ghi nhận đầy đủ khoảng trống (*gaps*) trong hồ sơ dossier; không phê duyệt bất kỳ PR công thức nào có chứa density conversion tùy tiện.

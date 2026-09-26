# P4 — Hồ sơ kiểm toán & Chuẩn hóa nội dung Batch 1 (Evidence-Clean Dossier)
**Trọng tâm:** 3 công thức ứng viên: **#01 Trứng luộc**, **#02 Bánh mì trứng ốp la**, **#19 Cải ngọt xào tỏi**  
**Cơ sở pháp lý & kỹ thuật:** `AGENTS.md`, `RULE[user_global]`, Schema v1 (`schemas/contract.schema.json`), `docs/governance/ADR_009_MEASUREMENT_POLICY_SPOON_NORMALIZATION_20260925.md` (Issue #69), `docs/governance/ADR_010_SERVING_PROTOCOL_BATCH_YIELD_RECIPES_20260925.md` (Issue #70), Ma trận khắc phục `docs/qa/recipe-remediation-matrix-20260921.md`, Issue #12 (comment 5826898573, 5828036624, 5828662318 & 5829141887).

---

## 1. Nguyên tắc cốt lõi thực thi (Governance & Domain Invariants)

1. **Không ép dữ liệu sang gram (Quantity Semantics):**
   - Giữ nguyên đơn vị gốc của nguồn khi schema hỗ trợ: Trứng (`piece`), Bánh mì (`piece`), Cà chua quả (`piece`), Khoai tây củ (`piece`), Hành tím củ (`piece`), Tỏi tép (`piece`).
   - Tuyệt đối không tự suy diễn trọng lượng trung bình (ví dụ: không ép trứng $= 55\text{g} - 60\text{g}$ hay cà chua $= 100\text{g}$ khi nguồn chỉ ghi quả/trái).
2. **Quy chuẩn đo lường và cấm quy đổi mật độ thìa tùy tiện (ADR-009 — Measurement Policy):**
   - Theo ADR-009 đã được phê duyệt và có hiệu lực (`IN EFFECT` trên `main@3189f0a`), cho phép chuẩn hóa thể tích từ thìa đong sang mililít ($1\text{ tsp} = 5\text{ ml}$, $1\text{ tbsp} = 15\text{ ml}$) **khi và chỉ khi** nguồn công thức xác định sử dụng thìa đong tiêu chuẩn (*standard measuring spoons*), với `role: "seasoning"`, `scaling: "review"`, và mô tả minh bạch thể tích kèm thìa gốc trong hướng dẫn thực hiện.
   - Nghiêm cấm tuyệt đối quy đổi Spoon $\rightarrow$ Gram đối với gia vị dạng khô (muối, đường, bột ngọt, hạt nêm, tiêu) khi thiếu bằng chứng mật độ (*density evidence*) đo lường thực tế hoặc thông số nhà sản xuất đúng SKU.
   - Các quy đổi suy đoán như $1/2\text{ tsp muối} \rightarrow 2.5\text{ g}$, $1/4\text{ tsp MSG} \rightarrow 1\text{ g}$, $1\text{ tsp hạt nêm} \rightarrow 4\text{ g}$ bị cấm hoàn toàn.
   - Các từ ngữ định tính: "muỗng", "thìa ăn cơm", "chút", "ít", "vừa đủ" tiếp tục duy trì trạng thái `HOLD`, nghiêm cấm tự ý ước tính.
3. **Chính sách khẩu phần và quy tắc Strict v1 Hold (ADR-010 — Serving Protocol):**
   - Theo ADR-010 đã được phê duyệt và có hiệu lực (`IN EFFECT` trên `main@3189f0a`), mọi công thức không có số người phục vụ rõ ràng từ nguồn gốc **tuyệt đối không được phép tạo file `Recipe` JSON v1** trong `content/recipes/`.
   - Nghiêm cấm hoàn toàn việc tự gán `baseServings` kỹ thuật / placeholder (như gán 10 hay 5 cho mẻ luộc 10 quả trứng) vì sẽ làm sai lệch hoàn toàn phép tính của engine scale và cấp phát tồn kho.
   - Không mở rộng Schema v1 cho cấu trúc batch-yield trong MVP.
   - Đường gỡ `HOLD` duy nhất là Điều kiện A (tác giả đính chính) hoặc Điều kiện B (biên bản Cook-Test / Editorial Record có danh tính người thực hiện/thẩm định kèm vai trò cụ thể, ngày thực hiện, tiêu chí phân chia khẩu phần cụ thể, và liên kết duy nhất với biến thể).
4. **Bảo toàn trung thực danh sách nguyên liệu và dữ liệu nguồn (Single-Variant Fidelity):**
   - Không tự ý giải quyết mâu thuẫn nguồn (như bảng ghi 1 tbsp muối vs bước ghi 1 tsp ~20g) bằng cách chọn bừa một con số.
   - Không tự ý chọn 1 trong 2 dòng lặp lại (như bảng ghi 2 dòng "cà chua 1 trái") khi chưa có bằng chứng xác nhận lỗi in ấn.
   - Không gọt bỏ nguyên liệu xuất hiện trong phương pháp (như cà rốt) chỉ vì bảng thiếu định lượng. Schema v1 yêu cầu định lượng số, nên công thức có nguyên liệu thiếu lượng chưa thể tạo Recipe JSON đầy đủ mà không làm mất dữ kiện.
   - Không tự bịa định lượng cho gia vị không đo lường (như dầu ăn ghi "ít", không được tự ước tính 10–15 ml).
5. **Chuẩn hóa an toàn thực phẩm theo đúng nguồn FoodSafety.gov:**
   - Hướng dẫn của FoodSafety.gov đối với trứng nguyên vỏ sống (*raw eggs in shell*): **Nấu đến khi cả lòng trắng và lòng đỏ đông đặc hoàn toàn (chín đặc)**.
   - Mốc nhiệt độ $71^\circ\text{C}$ ($160^\circ\text{F}$) áp dụng cho các món hỗn hợp trứng (*egg dishes* như quiche, frittata, trứng hấp/nướng), **không phải quy tắc thay thế trực tiếp cho một quả trứng ốp la hoặc trứng luộc nguyên quả**.
   - Nếu muốn thưởng thức trứng lòng đào (lòng đỏ chưa đông đặc), hướng dẫn an toàn chuẩn mực là **sử dụng trứng đã qua thanh trùng (pasteurized eggs)**.
   - Loại bỏ các tuyên bố suy đoán chưa kiểm chứng như "xào lửa lớn để diệt khuẩn bề mặt" vì chưa có quy trình được kiểm nghiệm (*validated process*) chứng minh mức giảm vi sinh vật cụ thể.
   - Khi chưa có chuyên gia an toàn thực phẩm thực tế ký duyệt, `safetyReview` bắt buộc phải là `null`.
6. **Định danh nguyên liệu đơn nhất (Canonical Form Invariants):**
   - Một bản ghi nguyên liệu chỉ đại diện cho một dạng vật lý đơn nhất tại thời điểm mua; không gộp nhiều dạng vật lý dưới một canonical form (ví dụ: không gộp `peeled-or-unpeeled`, không gộp `iodized-or-uniodized`, không gộp `meat or vegetable`).
   - Các loại nước chấm/sốt chế biến sẵn (nước tương, dầu hào) cần nhãn commercial SKU cụ thể để xác minh thành phần và rủi ro dị ứng (soy, wheat, mollusc), không tạo generic item thiếu nhãn.
7. **Quy tắc cổng dữ liệu (Evidence-First Policy):**
   - Cả 3 công thức #01, #02, #19 đều còn các khoảng trống dữ liệu thực tế (servings chưa xác định, xung đột định lượng, thiếu policy thìa, thiếu lượng củ quả).
   - **Tất cả 3 công thức được lưu giữ tại hồ sơ kiểm toán Markdown (Dossier)**, không vội vàng tạo file `content/recipes/*.json` với các giá trị chắp vá.
   - `content/recipes/` duy trì **0 recipe JSON**; `src/data/defaultCatalog.ts` duy trì **0 public recipes** (nguyên tắc fail-closed được bảo toàn tuyệt đối).

---

## 2. Kiểm toán chi tiết 3 công thức Batch 1

---

### Công thức #01: Trứng Luộc (`recipe-01-trung-luoc`)

- **Nguồn primary:** [Điện máy XANH — luộc trứng gà](https://www.dienmayxanh.com/vao-bep/cach-luoc-trung-ga-ngon-dung-thoi-gian-va-nhiet-do-de-boc-vo-23630) (`src-recipe-01`).
- **Trạng thái nghiên cứu:** `needs_review` / **QA HOLD**. Chưa tạo file `Recipe` JSON.
- **Dữ kiện nguyên bản:**
  - Phần nguyên liệu: 10 quả trứng gà, 1 quả chanh, 1 tbsp muối, định lượng ghi *"cho 10 quả trứng"* (hoàn toàn không ghi số người ăn).
  - Bước thực hiện: 1/2 quả chanh, 1 tsp muối kèm chú thích *(~20g)*.
  - Nước luộc: ngập trứng 2–3 cm, không có thể tích ml.
- **Các điểm bất định & Blocker dữ liệu qua ADR-009 & ADR-010:**
  1. *Khẩu phần (`baseServings`) — Bị chặn trực tiếp bởi ADR-010:* Nguồn không có số người. Ma trận QA đã nhấn mạnh *10 quả không phải 10 suất ăn*. ADR-010 (§2.1) quy định rõ: Cấm tạo file Recipe JSON v1 khi thiếu số suất; cấm gán placeholder (như gán 10 hay 5). Để gỡ bỏ trạng thái HOLD, công thức bắt buộc phải có biên bản Cook-Test / Editorial Record đạt chuẩn Điều kiện B (người thẩm định có danh tính và vai trò cụ thể, ngày thực hiện, tiêu chí phân chia khẩu phần cụ thể).
  2. *Đo lường & Mật độ muối — Bị chặn trực tiếp bởi ADR-009:* Bảng ghi 1 tbsp muối vs bước ghi 1 tsp muối kèm chú thích ~20g. Muối là gia vị khô; theo ADR-009 (§2.3), cấm tuyệt đối quy đổi Spoon sang Gram khi thiếu density evidence. Chú thích ~20g cho 1 tsp của nguồn là phi lý (1 tsp = 5 ml, không thể chứa 20g muối). Chanh ở bảng ghi 1 quả vs bước ghi 1/2 quả. Cả hai là xung đột nội tại của nguồn chưa được giải quyết.
  3. *An toàn thực phẩm:* Theo FoodSafety.gov, trứng luộc nguyên vỏ phải được nấu đến khi lòng trắng và lòng đỏ đông đặc hoàn toàn. Không gán mốc $71^\circ\text{C}$ của egg dishes cho trứng luộc nguyên vỏ.

---

### Công thức #02: Bánh Mì Trứng Ốp La (`recipe-02-banh-mi-op-la`)

- **Nguồn primary:** [Điện máy XANH — bánh mì trứng ốp la](https://www.dienmayxanh.com/vao-bep/cach-lam-banh-mi-trung-op-la-ngon-an-sang-kieu-moi-day-du-23491) (`src-recipe-02`).
- **Trạng thái nghiên cứu:** `needs_review` / **QA HOLD**. Chưa tạo file `Recipe` JSON.
- **Dữ kiện nguyên bản:**
  - Khẩu phần: 2 người.
  - Bảng nguyên liệu: 5 trứng gà, 2 ổ bánh mì, **2 dòng cà chua mỗi dòng ghi 1 trái**, 1 khoai tây, 2 củ hành, 3 tép tỏi, hành/ngò ít, gia vị ít.
  - Bước thực hiện: Có sơ chế và xào cà rốt; xào khoai tây, hành tím, tỏi với 1 tbsp dầu ăn, 1/2 tsp xì dầu, 1/2 tsp dầu hào. Chiên trứng trong 2–3 phút.
- **Các điểm bất định & Blocker dữ liệu qua ADR-009 & ADR-010:**
  1. *Khẩu phần (`baseServings`):* ĐẠT tiêu chí ADR-010 vì nguồn có số suất xác định (2 người).
  2. *Đo lường & Gia vị — Bị chặn bởi ADR-009:*
     - "hành/ngò ít, gia vị ít" là các từ ngữ định tính. Theo ADR-009 (§2.4), các từ ngữ này bắt buộc duy trì trạng thái `HOLD`, nghiêm cấm tự ý ước tính số đo.
     - 1 tbsp dầu ăn, 1/2 tsp xì dầu, 1/2 tsp dầu hào là gia vị lỏng/sệt. Mặc dù ADR-009 (§2.2) cho phép chuẩn hóa thể tích (1 tbsp = 15 ml, 1/2 tsp = 2.5 ml), nhưng điều kiện tiên quyết là nguồn phải xác định dùng thìa đong tiêu chuẩn phòng bếp, chưa được chứng minh đối với nguồn Điện máy XANH gia dụng.
  3. *Trùng lặp cà chua & Thiếu định lượng cà rốt:* Bảng nguyên liệu có 2 dòng cà chua (mỗi dòng 1 trái); bước xào xuất hiện cà rốt nhưng bảng nguyên liệu hoàn toàn không có cà rốt và không có định lượng. Schema v1 bắt buộc quantity là số dương hữu hạn, không thể tạo JSON hợp lệ mà không bỏ sót nguyên liệu hoặc bịa định lượng.
  4. *Phương pháp chiên & An toàn thực phẩm:* Nguồn mô tả chiên 2–3 phút tạo trứng ốp la lòng đào. FoodSafety.gov quy định trứng gia cầm sống phải nấu đến khi lòng đỏ và lòng trắng chín đặc hoàn toàn; nếu muốn dùng lòng đào thì khuyến nghị chuyển sang sử dụng trứng đã thanh trùng (*pasteurized eggs*). Không gắn mốc $71^\circ\text{C}$ làm điều kiện thay thế cho trứng ốp la.
  5. *Dị nguyên & SKU:* Xì dầu và dầu hào là sản phẩm chế biến sẵn, có nguy cơ chứa `soy`, `wheat`, `mollusc`. Cần xác định SKU thương phẩm cụ thể trước khi lập hồ sơ clearance.

---

### Công thức #19: Cải Ngọt Xào Tỏi (`recipe-19-cai-ngot-xao-toi`)

- **Nguồn primary:** [Điện máy XANH — cải ngọt xào tỏi, cách hai](https://www.dienmayxanh.com/vao-bep/cach-lam-cai-ngot-xao-toi-thom-ngon-dan-da-cho-bua-com-gia-08889) (`src-recipe-19`).
- **Trạng thái nghiên cứu:** `needs_review` / **QA HOLD**. Chưa tạo file `Recipe` JSON.
- **Dữ kiện nguyên bản:**
  - Khẩu phần: 2 người ăn (Cách 2; loại trừ Cách 1 dùng 1 kg cải).
  - Nguyên liệu: 500 g cải ngọt, 5 tép tỏi, 1 tsp dầu hào, 1/2 tsp muối, 1/4 tsp MSG (bột ngọt), 1 tsp hạt nêm, dầu ăn ghi "ít".
  - Bước thực hiện: Phi tỏi với dầu, xào cải trên lửa lớn 2–3 phút, nêm gia vị, đảo đều 1 phút rồi tắt bếp.
- **Các điểm bất định & Blocker dữ liệu qua ADR-009 & ADR-010:**
  1. *Khẩu phần (`baseServings`):* ĐẠT tiêu chí ADR-010 vì nguồn có số suất xác định (2 người ăn).
  2. *Quy đổi mật độ gia vị khô — Bị chặn trực tiếp bởi ADR-009:*
     - 1/2 tsp muối, 1/4 tsp MSG, 1 tsp hạt nêm là các gia vị khô dạng hạt/tinh thể.
     - Theo ADR-009 (§2.3), **nghiêm cấm tuyệt đối quy đổi Spoon sang Gram khi thiếu Density Evidence**. Việc tự ý gán 2.5 g muối, 1 g MSG, 4 g hạt nêm là vi phạm trực tiếp ADR-009 và `RULE[user_global]`. Khi chưa có thực nghiệm cân đo mật độ hoặc thông số SKU, công thức bắt buộc phải duy trì trạng thái `HOLD`.
     - Lượng dầu ăn ghi "ít" là từ ngữ định tính, theo ADR-009 (§2.4) bị cấm ước lượng thành "10–15 ml".
  3. *Hao hụt & Dạng vật lý:*
     - Cải ngọt: 500 g mua vào chưa có tỷ lệ hao hụt khi nhặt lá sâu, cắt gốc già.
     - Tỏi tép và muối ăn cần định danh chuẩn dạng vật lý đơn nhất (`garlic-clove-raw-peeled`, `salt-fine-iodized`) theo AGY.
     - Dầu hào cần xác định SKU thương mại cụ thể để thẩm định dị nguyên.
  4. *Loại bỏ claim an toàn chưa kiểm chứng:* Bỏ toàn bộ nhận định "xào lửa lớn để diệt khuẩn bề mặt" vì chưa có quy trình kiểm nghiệm vi sinh thực tế.

---

## 3. Delta-Review chuyên sâu theo ADR-009 & ADR-010 và Ma trận giải phóng

### 3.1. Bảng ma trận đối soát 3 công thức Batch 1

| Recipe | Nguồn khẩu phần | Cổng ADR-010 (Serving Protocol) | Cổng ADR-009 (Measurement Policy) | Bất định nguồn / Dữ liệu khác | Quyết định phân loại (Disposition) |
|---|---|---|---|---|---|
| **#01 Trứng luộc** | Không ghi (chỉ ghi mẻ "10 quả trứng") | **BLOCKED (FAIL)**: Thiếu số suất; cấm placeholder servings; chưa có biên bản Điều kiện B. | **BLOCKED (FAIL)**: Xung đột 1 tbsp vs 1 tsp (~20g); muối khô cấm quy đổi thìa sang gram. | Chanh 1 quả vs 1/2 quả; thiếu thể tích nước luộc; chín đặc hoàn toàn. | **QA HOLD** / `dossier_ready` (evidence-only, 0 JSON) |
| **#02 Bánh mì ốp la** | 2 người | **PASSED (OK)**: Khẩu phần xác định từ nguồn. | **BLOCKED (FAIL)**: Gia vị "ít", hành ngò "ít" bị HOLD; thìa đong chưa có chứng cứ tiêu chuẩn. | Cà rốt thiếu định lượng trong bảng; cà chua lặp 2 dòng; thiếu SKU xì dầu/dầu hào. | **QA HOLD** / `dossier_ready` (evidence-only, 0 JSON) |
| **#19 Cải ngọt xào tỏi** | 2 người | **PASSED (OK)**: Khẩu phần xác định từ nguồn. | **BLOCKED (FAIL)**: Muối 1/2 tsp, MSG 1/4 tsp, hạt nêm 1 tsp thiếu density evidence; dầu ăn "ít" cấm ước lượng. | Hao hụt nhặt rau chưa đo; thiếu SKU dầu hào; dạng vật lý tỏi/muối. | **QA HOLD** / `dossier_ready` (evidence-only, 0 JSON) |

### 3.2. Tuyên bố nguyên tắc cốt lõi (Core Invariant)

> **Việc ban hành và merge ADR-009 cùng ADR-010 KHÔNG tự động giải phóng bất kỳ công thức nào khỏi trạng thái QA HOLD.**
>
> Hai ADR này đóng vai trò xác lập **cơ chế pháp lý và điều kiện kỹ thuật cần và đủ** để các tác tử biết chính xác điều kiện nào cần thỏa mãn trước khi một công thức được phép chuyển từ hồ sơ nghiên cứu Markdown (`dossier`) sang file dữ liệu `Recipe` JSON v1. Mọi nỗ lực vội vàng tạo file JSON khi chưa có bằng chứng thực tế đều vi phạm trực tiếp các quyết định kiến trúc đã ban hành.

### 3.3. Kế hoạch hành động giải phóng từng công thức (Actionable Unblocking Roadmap)

Để có thể đưa từng công thức từ Dossier sang `content/recipes/*.json` hợp lệ, các tác tử cần thực hiện đúng quy trình sau:

#### A. Đối với Công thức #01 (`recipe-01-trung-luoc`):
1. **Bếp thử nghiệm / Biên tập (Test Kitchen / Editorial):**
   - Thực hiện quy trình nấu thử và lập **Biên bản thử nghiệm bếp / hiệu đính (Cook-Test / Editorial Record)** theo đúng **Điều kiện B của ADR-010**.
   - Biên bản phải đáp ứng đủ 4 tiêu chuẩn bắt buộc:
     * *Danh tính người thực hiện/thẩm định:* Họ tên cụ thể kèm vai trò trong dự án (ví dụ: reviewer hoặc người nấu thử nghiệm; không dùng nhãn ẩn danh "Agent" hay "Protocol").
     * *Thời điểm thực hiện:* Ngày thẩm định chính xác (`YYYY-MM-DD`).
     * *Tiêu chí chia khẩu phần cụ thể:* Ghi rõ tiêu chí phân chia khẩu phần thực tế (ví dụ: định mức 2 quả trứng luộc/suất ăn sáng kèm tinh bột, hoặc khối lượng trứng bóc vỏ thực tế tính bằng gram/suất ăn).
     * *Liên kết biến thể duy nhất:* Biên bản chỉ áp dụng cho mẻ luộc trứng gà nguyên vỏ biến thể #01.
   - Thử nghiệm thực tế để chuẩn hóa lượng muối và chanh thêm vào nước luộc (chỉ đóng vai trò chất trợ bóc vỏ, không ngấm vào ruột trứng).
2. **AGY:**
   - Chuẩn hóa định danh nguyên liệu trứng gà sống (`egg-chicken-raw-whole`).

#### B. Đối với Công thức #02 (`recipe-02-banh-mi-op-la`):
1. **Nghiên cứu & Bếp thử nghiệm (Research & Kitchen):**
   - Làm rõ số lượng cà chua: Xác nhận xem 2 dòng "cà chua 1 trái" là lỗi in lặp (dùng 1 trái) hay chủ đích dùng 2 trái (1 xào sốt, 1 ăn kèm).
   - Đo lường định lượng cà rốt: Thực nghiệm bổ sung khối lượng cà rốt thực tế cho bước xào (ví dụ: 1/2 củ hoặc số gram cụ thể).
   - Đo lường thể tích gia vị: Xác định định lượng thể tích cụ thể cho dầu ăn, xì dầu, dầu hào; loại bỏ từ ngữ định tính "gia vị ít".
2. **AGY:**
   - Ban hành các bản ghi nguyên liệu: `bread-baguette-vn`, `egg-chicken-raw-whole`, `tomato-raw`, `potato-raw`, `shallot-raw`, `garlic-clove-raw-peeled`.
   - Xác định SKU thương phẩm cụ thể cho xì dầu và dầu hào (kèm thông tin dị nguyên `soy`, `wheat`, `mollusc`).

#### C. Đối với Công thức #19 (`recipe-19-cai-ngot-xao-toi`):
1. **Bếp thử nghiệm (Test Kitchen Density Protocol — ADR-009 §2.3):**
   - Thực hiện cân đo mật độ thực nghiệm phòng bếp bằng cân tiểu ly chính xác $0.1\text{g}$ cho các loại gia vị khô sử dụng trong công thức:
     * Đo khối lượng gram thực tế của $1/2\text{ tsp}$ muối ăn tinh iod.
     * Đo khối lượng gram thực tế của $1/4\text{ tsp}$ bột ngọt (MSG).
     * Đo khối lượng gram thực tế của $1\text{ tsp}$ hạt nêm.
     * Lập biên bản đo lường lưu trữ tại `docs/research/` làm căn cứ density evidence hợp lệ.
   - Đo thể tích dầu ăn thực tế (bằng ml) cần thiết để phi 5 tép tỏi và xào chín 500 g cải ngọt, thay thế cho từ ngữ "ít".
   - Đo tỷ lệ hao hụt nhặt rau (trimming loss) để xác định khối lượng ăn được thực tế (*edible yield*).
2. **AGY:**
   - Ban hành các bản ghi nguyên liệu đơn dạng vật lý: `mustard-greens-raw`, `garlic-clove-raw-peeled`, `salt-fine-iodized`, `msg-crystalline`, `seasoning-powder-standard`, `cooking-oil-refined`.
   - Xác định SKU thương phẩm cho dầu hào.

---

## 4. Trạng thái kiểm chứng kỹ thuật (Quality Gate Confirmation)

- **`content/recipes/`:** 0 file JSON (Bảo toàn tuyệt đối: không có recipe JSON chắp vá nào được tạo).
- **`content/ingredients/`:** 10 file JSON nguyên bản từ `main` (Không đưa vào các định danh gộp form chưa qua AGY duyệt).
- **`src/data/defaultCatalog.ts`:** 0 public recipes (Bảo toàn tuyệt đối nguyên tắc fail-closed).
- **Kiểm thử tự động trên nhánh:**
  - `npm run validate:content`: **PASS** (10 ingredients, 0 recipes, 30 sources structurally valid).
  - `npm run typecheck`: **PASS** (0 errors).
  - `npm run lint`: **PASS** (0 errors).
  - `npm test -- --run`: **PASS** (35/35 test files, 203/203 tests passed).
  - `npm run build`: **PASS** (Public dist leakage audit passed: 0 forbidden sentinels found).


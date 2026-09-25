# P4 — Hồ sơ kiểm toán & Chuẩn hóa nội dung Batch 1 (Evidence-Clean Dossier)
**Trọng tâm:** 3 công thức ứng viên: **#01 Trứng luộc**, **#02 Bánh mì trứng ốp la**, **#19 Cải ngọt xào tỏi**  
**Cơ sở pháp lý & kỹ thuật:** `AGENTS.md`, `RULE[user_global]`, Schema v1 (`schemas/contract.schema.json`), Ma trận khắc phục `docs/qa/recipe-remediation-matrix-20260921.md`, Issue #12 (comment 5826898573, 5828036624 & 5828662318).

---

## 1. Nguyên tắc cốt lõi thực thi (Governance & Domain Invariants)

1. **Không ép dữ liệu sang gram (Quantity Semantics):**
   - Giữ nguyên đơn vị gốc của nguồn khi schema hỗ trợ: Trứng (`piece`), Bánh mì (`piece`), Cà chua quả (`piece`), Khoai tây củ (`piece`), Hành tím củ (`piece`), Tỏi tép (`piece`).
   - Tuyệt đối không tự suy diễn trọng lượng trung bình (ví dụ: không ép trứng $= 55\text{g} - 60\text{g}$ hay cà chua $= 100\text{g}$ khi nguồn chỉ ghi quả/trái).
2. **Không tự quy đổi thể tích & mật độ thìa khi chưa có căn cứ (No Unverified Spoon Density Conversions):**
   - Playbook nghiêm cấm tự ý chuyển đổi đơn vị thìa (`tsp`, `tbsp`) sang `gram` (mật độ) hoặc `ml` (thể tích) khi chưa có chính sách đo lường (Measurement Policy / ADR) hoặc thực nghiệm bếp được phê duyệt.
   - Các quy đổi suy đoán như $1/2\text{ tsp muối} \rightarrow 2.5\text{ g}$, $1/4\text{ tsp MSG} \rightarrow 1\text{ g}$, $1\text{ tsp hạt nêm} \rightarrow 4\text{ g}$ là density conversion tùy tiện và **phải loại bỏ hoàn toàn khỏi schema v1**.
   - Đối với thể tích $1\text{ tsp} \rightarrow 5\text{ ml}$ hay $1\text{ tbsp} \rightarrow 15\text{ ml}$, hệ thống cần có Measurement Policy / ADR chính thức xác định chuẩn thìa của nguồn trước khi encode thành JSON.
3. **Không dùng placeholder khẩu phần làm sai lệch logic nghiệp vụ (No Placeholder Servings):**
   - Engine scale (`scaleRecipe`) thực sự sử dụng tỷ lệ $\text{requestedServings} / \text{baseServings}$.
   - Khi nguồn không ghi số người ăn (ví dụ mẻ luộc 10 quả trứng), việc tự đặt `baseServings: 10` hay `5` là tạo placeholder thay đổi bản chất nghiệp vụ phân bổ.
   - Khi chưa có chứng cứ số người ăn thực tế từ tác giả hoặc thử nghiệm phục vụ, **không tạo file Recipe JSON v1** mà giữ hồ sơ trong dossier Markdown.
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
- **Các điểm bất định & Blocker dữ liệu:**
  1. *Khẩu phần (`baseServings`):* Nguồn không có số người. Ma trận QA đã nhấn mạnh *10 quả không phải 10 suất ăn*. Nếu gán `baseServings: 10` (1 quả/suất) hay `5` (2 quả/suất) đều là gán placeholder làm sai lệch logic scaling của engine. Schema v1 chưa có cấu trúc biểu diễn mẻ luộc (*batch*) tách biệt với số người ăn. Cần tác giả hiệu đính hoặc bếp thử nghiệm xác định số suất thực tế.
  2. *Xung đột muối/chanh:* Bảng ghi 1 tbsp muối vs bước ghi 1 tsp muối kèm chú thích ~20g (giữ nguyên hai dữ kiện độc lập từ nguồn gốc, không tự suy diễn khối lượng gram cho tablespoon khi chưa có density evidence). Chanh ở bảng ghi 1 quả vs bước ghi 1/2 quả. Cả hai chỉ là phụ gia hỗ trợ vật lý để dễ bóc vỏ, nhưng việc tự ý chọn một giá trị mà không qua hiệu đính tác giả hoặc thử bếp là thiếu căn cứ.
  3. *An toàn thực phẩm:* Theo FoodSafety.gov, trứng luộc nguyên vỏ phải được nấu đến khi lòng trắng và lòng đỏ đông đặc hoàn toàn. Không gán mốc $71^\circ\text{C}$ của egg dishes cho trứng luộc nguyên vỏ.

---

### Công thức #02: Bánh Mì Trứng Ốp La (`recipe-02-banh-mi-op-la`)

- **Nguồn primary:** [Điện máy XANH — bánh mì trứng ốp la](https://www.dienmayxanh.com/vao-bep/cach-lam-banh-mi-trung-op-la-ngon-an-sang-kieu-moi-day-du-23491) (`src-recipe-02`).
- **Trạng thái nghiên cứu:** `needs_review` / **QA HOLD**. Chưa tạo file `Recipe` JSON.
- **Dữ kiện nguyên bản:**
  - Khẩu phần: 2 người.
  - Bảng nguyên liệu: 5 trứng gà, 2 ổ bánh mì, **2 dòng cà chua mỗi dòng ghi 1 trái**, 1 khoai tây, 2 củ hành, 3 tép tỏi, hành/ngò ít, gia vị ít.
  - Bước thực hiện: Có sơ chế và xào cà rốt; xào khoai tây, hành tím, tỏi với 1 tbsp dầu ăn, 1/2 tsp xì dầu, 1/2 tsp dầu hào. Chiên trứng trong 2–3 phút.
- **Các điểm bất định & Blocker dữ liệu:**
  1. *Trùng lặp cà chua:* Nguồn hiển thị 2 dòng cà chua mỗi dòng 1 trái. Chưa có bằng chứng xác nhận đây là lỗi đánh máy hay thực tế dùng 2 trái.
  2. *Thiếu định lượng cà rốt:* Cà rốt có mặt ở bước xào nhưng hoàn toàn vắng bóng trong bảng nguyên liệu. Schema v1 bắt buộc quantity là số dương hữu hạn, không cho phép để trống hay gọt bỏ cà rốt khỏi phương pháp.
  3. *Thiếu chính sách quy đổi thìa (Spoon Policy Gap):* 1/2 tsp xì dầu và 1/2 tsp dầu hào chưa thể encode sang ml/g khi chưa có Measurement Policy / ADR xác định chuẩn thìa nguồn.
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
- **Các điểm bất định & Blocker dữ liệu:**
  1. *Quy đổi mật độ gia vị (Density Conversion Blocker):* 1/2 tsp muối $\neq 2.5\text{g}$, 1/4 tsp MSG $\neq 1\text{g}$, 1 tsp hạt nêm $\neq 4\text{g}$. Việc tự gán khối lượng gram cho các đơn vị thìa thể tích vi phạm nguyên tắc không bịa đặt số liệu. Cần ADR chuẩn hóa thìa hoặc giữ nguyên vẹn ở dạng văn bản nghiên cứu.
  2. *Dầu ăn không định lượng:* Lượng dầu ăn ghi "ít" không thể tùy tiện ước tính thành "10–15 ml".
  3. *Loại bỏ claim an toàn chưa kiểm chứng:* Bỏ toàn bộ nhận định "xào lửa lớn để diệt khuẩn bề mặt" vì chưa có quy trình kiểm nghiệm vi sinh thực tế.
  4. *Định danh tỏi và gia vị (AGY Invariant):*
     - Tỏi tép cần định danh chuẩn tách biệt với tỏi củ nguyên vẹn.
     - Muối ăn và hạt nêm cần tách bạch dạng vật lý (iodized vs uniodized, hạt nêm thịt vs hạt nêm rau củ) thay vì gộp chung.

---

## 3. Kiến nghị chính sách & Việc cần làm tiếp theo (Roadmap to Resolution)

Để có thể đưa 3 công thức này từ Dossier vào `content/recipes/*.json` hợp lệ:

1. **Về phía Project Owner & Maintainer:**
   - **Ban hành ADR Measurement Policy:** Quy định chuẩn thể tích cho đơn vị thìa ($1\text{ tsp} = 5\text{ ml}$, $1\text{ tbsp} = 15\text{ ml}$) và bảng hệ số mật độ chuẩn phòng bếp cho từng loại gia vị thông dụng (muối, đường, bột ngọt, hạt nêm), hoặc quyết định chỉ chấp nhận công thức có định lượng gram/ml trực tiếp.
   - **Ban hành Serving Protocol:** Hướng dẫn cách xử lý các công thức chỉ ghi mẻ nấu (*batch yield*, ví dụ luộc 10 quả trứng, nấu 1 nồi nước chanh) mà không ghi số suất ăn.
2. **Về phía AGY (Từ điển nguyên liệu):**
   - Rà soát và ban hành các bản ghi nguyên liệu đơn dạng vật lý (*single physical form*): `garlic-clove-raw-peeled`, `garlic-clove-raw-unpeeled`, `salt-fine-iodized`, `salt-fine-uniodized`.
   - Thu thập nhãn SKU thương mại cho dầu hào và xì dầu để xác minh chính xác thành phần dị nguyên.
3. **Về phía Bếp thử nghiệm & Biên tập:**
   - Thực nghiệm đo đạc lượng dầu xào thực tế cho 500g rau cải ngọt.
   - Thử nghiệm xác định số suất ăn thực tế cho mẻ luộc 10 quả trứng.
   - Hiệu đính nguồn về số lượng cà chua (1 hay 2 trái) và định lượng cà rốt trong món bánh mì ốp la.

---

## 4. Trạng thái kiểm chứng kỹ thuật (Quality Gate Confirmation)

- **`content/recipes/`:** 0 file JSON (Đã dọn dẹp toàn bộ file nháp chưa đủ bằng chứng).
- **`content/ingredients/`:** 10 file JSON nguyên bản từ `main` (Không đưa vào các định danh gộp form chưa qua AGY duyệt).
- **`src/data/defaultCatalog.ts`:** 0 public recipes (Bảo toàn tuyệt đối nguyên tắc fail-closed).
- **Kiểm thử tự động:**
  - `npm run validate:content`: **PASS** (10 ingredients, 0 recipes, 30 sources structurally valid).
  - `npm run typecheck`: **PASS** (0 errors).
  - `npm run lint`: **PASS** (0 errors).
  - `npm test -- --run`: **PASS** (35/35 test files, 203/203 tests passed).
  - `npm run build`: **PASS** (Public dist leakage audit passed: 0 forbidden sentinels found).

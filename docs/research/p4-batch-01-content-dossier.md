# P4 — Hồ sơ kiểm toán & Chuẩn hóa nội dung Batch 1 (Evidence-Clean Dossier)
**Trọng tâm:** 3 công thức ứng viên: **#01 Trứng luộc**, **#02 Bánh mì trứng ốp la**, **#19 Cải ngọt xào tỏi**  
**Cơ sở pháp lý & kỹ thuật:** `AGENTS.md`, `RULE[user_global]`, Schema v1 (`schemas/contract.schema.json`), `docs/governance/ADR_009_MEASUREMENT_POLICY_SPOON_NORMALIZATION_20260925.md` (Issue #69), `docs/governance/ADR_010_SERVING_PROTOCOL_BATCH_YIELD_RECIPES_20260925.md` (Issue #70), Issue #72 (`P4-EVIDENCE-01`), Ma trận khắc phục `docs/qa/recipe-remediation-matrix-20260921.md`, Issue #12 (comment 5826898573, 5828036624, 5828662318, 5829141887 & 5842710641).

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
   - Không tự ý giải quyết mâu thuẫn nguồn (như bảng ghi 1 tbsp muối vs bước ghi 1 tsp ~20g) bằng cách chọn bừa một con số hoặc đưa ra các suy đoán chưa có căn cứ thực nghiệm.
   - Không tự ý chọn 1 trong 2 dòng lặp lại (như bảng ghi 2 dòng "cà chua 1 trái") khi chưa có bằng chứng xác nhận lỗi in ấn.
   - Không gọt bỏ nguyên liệu xuất hiện trong phương pháp (như cà rốt) chỉ vì bảng thiếu định lượng. Schema v1 yêu cầu định lượng số, nên công thức có nguyên liệu thiếu lượng chưa thể tạo Recipe JSON đầy đủ mà không làm mất dữ kiện.
   - Không tự bịa định lượng cho gia vị không đo lường (như dầu ăn ghi "ít", không được tự ước tính 10–15 ml).
5. **Chuẩn hóa an toàn thực phẩm theo đúng nguồn FoodSafety.gov:**
   - Hướng dẫn của FoodSafety.gov đối với trứng nguyên vỏ sống (*raw eggs in shell*): **Nấu đến khi cả lòng trắng và lòng đỏ đông đặc hoàn toàn (chín đặc)**.
   - Mốc nhiệt độ $71^\circ\text{C}$ ($160^\circ\text{F}$) áp dụng cho các món hỗn hợp trứng (*egg dishes* như quiche, frittata, trứng hấp/nướng), **không phải quy tắc thay thế trực tiếp cho một quả trứng ốp la hoặc trứng luộc nguyên quả**.
   - Nếu muốn thưởng thức trứng lòng đào (lòng đỏ chưa đông đặc), hướng dẫn an toàn chuẩn mực là **sử dụng trứng đã qua thanh trùng (pasteurized eggs)**.
   - Loại bỏ các tuyên bố suy đoán chưa kiểm chứng như "xào lửa lớn để diệt khuẩn bề mặt" vì chưa có quy trình được kiểm nghiệm (*validated process*) chứng minh mức giảm vi sinh vật cụ thể.
   - Khi chưa có chuyên gia an toàn thực phẩm thực tế ký duyệt, `safetyReview` bắt buộc phải là `null`.
6. **Định danh nguyên liệu đơn nhất (Canonical Form Invariants) & Mã ứng viên dự thảo:**
   - Một bản ghi nguyên liệu chỉ đại diện cho một dạng vật lý đơn nhất tại thời điểm mua; không gộp nhiều dạng vật lý dưới một canonical form (ví dụ: không gộp `peeled-or-unpeeled`, không gộp `iodized-or-uniodized`, không gộp `meat or vegetable`).
   - Các loại nước chấm/sốt chế biến sẵn (nước tương, dầu hào) cần nhãn commercial SKU cụ thể để xác minh thành phần và rủi ro dị ứng (soy, wheat, mollusc), không tạo generic item thiếu nhãn.
   - Mọi mã định danh nguyên liệu do tác tử đề xuất trong hồ sơ nghiên cứu chỉ là **mã ứng viên dự thảo (draft candidate IDs)**; tuyệt đối không tự coi là canonical IDs cho đến khi AGY chính thức ban hành file JSON kèm hồ sơ provenance trong `content/ingredients/`.
7. **Khung phân loại chứng cứ ba thành phần (Issue #72 — P4-EVIDENCE-01 Framework):**
   - **S (Source Clarification):** Bằng chứng trực tiếp làm rõ ý định gốc của tác giả hoặc đơn vị xuất bản (đính chính công khai từ tác giả, tư liệu hình ảnh/video gốc từ nguồn).
   - **P (Project Cook-Test / Editorial Variant):** Dữ liệu đo lường và định lượng do dự án tiến hành thử nghiệm và thẩm định độc lập. Đây là **biến thể do dự án kiểm nghiệm (project-tested derivative)**, tuyệt đối không được gán ghép hoặc tuyên bố rằng nguồn gốc ban đầu vốn đã định lượng như vậy.
   - **M (Measurement Evidence):** Bằng chứng đo lường vật lý (mật độ, dung tích, khối lượng) theo giao thức chuẩn hóa bắt buộc: gắn chặt với SKU thương phẩm cụ thể, dạng vật lý xác định, dụng cụ đo lường tiêu chuẩn, có tối thiểu 3 lần đo lặp lại, ghi nhận giá trị trung bình kèm **khoảng dao động quan sát được**, người đo và ngày thực hiện. M chỉ xác lập quan hệ đo của **thể tích đã được định nghĩa**; M không tự chứng minh rằng ký hiệu `tsp`/`tbsp` trong nguồn gốc tương ứng với thìa đong chuẩn 5/15 ml. Muốn dùng M để normalize trực tiếp lượng thìa của nguồn phải có thêm S evidence xác nhận semantics thìa đong chuẩn; nếu thiếu S, phép đo chỉ được dùng để định nghĩa biến thể P của dự án.
8. **Tính hợp lệ của trạng thái Unknown trong Schema v1:**
   - Trong Schema v1, thuộc tính `edibleYield.kind = "unknown"` là một trạng thái hoàn toàn hợp lệ và bảo toàn tính trung thực khi chưa có dữ liệu đo lường thực tế. Không bắt buộc phải đo tỷ lệ hao hụt (trimming/yield) nếu luồng tính toán chưa đòi hỏi quy đổi khối lượng ăn được.
9. **Quy tắc cổng dữ liệu (Evidence-First Policy):**
   - Cả 3 công thức #01, #02, #19 đều còn các khoảng trống dữ liệu thực tế (servings chưa xác định, xung đột định lượng, thiếu density evidence, thiếu lượng củ quả).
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
- **Các điểm bất định & Blocker dữ liệu qua ADR-009, ADR-010 & Issue #72:**
  1. *Khẩu phần (`baseServings`) — Bị chặn trực tiếp bởi ADR-010:* Nguồn không có số người (chỉ ghi "cho 10 quả trứng"). Ma trận QA đã nhấn mạnh *10 quả không phải 10 suất ăn*. ADR-010 (§2.1) quy định rõ: Cấm tạo file Recipe JSON v1 khi thiếu số suất; cấm gán placeholder (như gán 10 hay 5). Để gỡ bỏ trạng thái HOLD, công thức bắt buộc phải có minh chứng loại **S (Source Clarification)** từ tác giả/nhà xuất bản hoặc lập biên bản Cook-Test / Editorial Record loại **P (Project Variant)** đạt chuẩn Điều kiện B của ADR-010 (người thẩm định có danh tính và vai trò cụ thể, ngày thực hiện, tiêu chí phân chia khẩu phần cụ thể dựa trên thực tế phục vụ; tuyệt đối không gieo sẵn định mức trước thử nghiệm).
  2. *Đo lường & Mật độ muối — Bị chặn trực tiếp bởi ADR-009:* Bảng nguyên liệu ghi 1 tbsp muối vs bước thực hiện ghi 1 tsp muối kèm chú thích ~20g. Muối là gia vị khô; theo ADR-009 (§2.3), cấm tuyệt đối quy đổi Spoon sang Gram khi thiếu Measurement Evidence (loại **M**). Chú thích ~20g cho 1 tsp của nguồn thể hiện sự mâu thuẫn nội tại và chưa có bằng chứng đo lường đủ để dự án chuẩn hóa. Đồng thời, M evidence tự thân không chứng minh `tsp`/`tbsp` của nguồn là thìa đong chuẩn 5/15 ml; muốn normalize trực tiếp lượng thìa của nguồn cần thêm S evidence về semantics dụng cụ. Chanh ở bảng ghi 1 quả vs bước ghi 1/2 quả. Cả hai là xung đột dữ liệu chưa được giải quyết từ nguồn gốc; không đưa ra các phỏng đoán chưa có bằng chứng khoa học về mức độ thẩm thấu của muối/chanh vào ruột trứng.
  3. *An toàn thực phẩm:* Theo FoodSafety.gov, trứng luộc nguyên vỏ phải được nấu đến khi lòng trắng và lòng đỏ đông đặc hoàn toàn. Không gán mốc $71^\circ\text{C}$ của egg dishes cho trứng luộc nguyên vỏ.

---

### Công thức #02: Bánh Mì Trứng Ốp La (`recipe-02-banh-mi-op-la`)

- **Nguồn primary:** [Điện máy XANH — bánh mì trứng ốp la](https://www.dienmayxanh.com/vao-bep/cach-lam-banh-mi-trung-op-la-ngon-an-sang-kieu-moi-day-du-23491) (`src-recipe-02`).
- **Trạng thái nghiên cứu:** `needs_review` / **QA HOLD**. Chưa tạo file `Recipe` JSON.
- **Dữ kiện nguyên bản:**
  - Khẩu phần: 2 người.
  - Bảng nguyên liệu: 5 trứng gà, 2 ổ bánh mì, **2 dòng cà chua mỗi dòng ghi 1 trái**, 1 khoai tây, 2 củ hành, 3 tép tỏi, hành/ngò ít, gia vị ít.
  - Bước thực hiện: Có sơ chế và xào cà rốt; xào khoai tây, hành tím, tỏi với 1 tbsp dầu ăn, 1/2 tsp xì dầu, 1/2 tsp dầu hào. Chiên trứng trong 2–3 phút.
- **Các điểm bất định & Blocker dữ liệu qua ADR-009, ADR-010 & Issue #72:**
  1. *Khẩu phần (`baseServings`):* ĐẠT tiêu chí ADR-010 vì nguồn có số suất xác định (2 người).
  2. *Đo lường & Gia vị — Bị chặn bởi ADR-009:*
     - "hành/ngò ít, gia vị ít" là các từ ngữ định tính. Theo ADR-009 (§2.4), các từ ngữ này bắt buộc duy trì trạng thái `HOLD`, nghiêm cấm tự ý ước tính số đo.
     - 1 tbsp dầu ăn, 1/2 tsp xì dầu, 1/2 tsp dầu hào là gia vị lỏng/sệt. Mặc dù ADR-009 (§2.2) cho phép chuẩn hóa thể tích (1 tbsp = 15 ml, 1/2 tsp = 2.5 ml), nhưng điều kiện tiên quyết là nguồn phải xác định dùng thìa đong tiêu chuẩn phòng bếp, chưa được chứng minh đối với nguồn Điện máy XANH gia dụng.
  3. *Trùng lặp cà chua & Thiếu định lượng cà rốt — Yêu cầu phân định S vs P theo Issue #72:* Bảng nguyên liệu có 2 dòng cà chua (mỗi dòng 1 trái); bước xào xuất hiện cà rốt nhưng bảng nguyên liệu hoàn toàn không có cà rốt và không có định lượng. Schema v1 bắt buộc quantity là số dương hữu hạn, không thể tạo JSON hợp lệ mà không bỏ sót nguyên liệu hoặc bịa định lượng. Bắt buộc phải phân định rõ:
     - Ưu tiên minh chứng **S (Source Clarification)** để xác định xem tác giả có nhầm lẫn văn bản hay không.
     - Nếu không có phản hồi từ nguồn S, việc đo lường bổ sung qua cook-test sẽ tạo ra một **biến thể do dự án kiểm nghiệm (Project-Tested Derivative P)**, tuyệt đối không được gán ghép rằng nguồn gốc ban đầu vốn đã định lượng như vậy.
  4. *Phương pháp chiên & An toàn thực phẩm:* Nguồn mô tả chiên 2–3 phút tạo trứng ốp la lòng đào. FoodSafety.gov quy định trứng gia cầm sống phải nấu đến khi lòng đỏ và lòng trắng chín đặc hoàn toàn; nếu muốn dùng lòng đào thì khuyến nghị chuyển sang sử dụng trứng đã thanh trùng (*pasteurized eggs*). Không gắn mốc $71^\circ\text{C}$ làm điều kiện thay thế cho trứng ốp la.
  5. *Dị nguyên & SKU:* Xì dầu và dầu hào là sản phẩm chế biến sẵn, có nguy cơ chứa `soy`, `wheat`, `mollusc`. Cần xác định SKU thương phẩm cụ thể trước khi lập hồ sơ clearance. Các mã ID AGY đề xuất chỉ là mã ứng viên dự thảo (*draft candidate IDs*).

---

### Công thức #19: Cải Ngọt Xào Tỏi (`recipe-19-cai-ngot-xao-toi`)

- **Nguồn primary:** [Điện máy XANH — cải ngọt xào tỏi, cách hai](https://www.dienmayxanh.com/vao-bep/cach-lam-cai-ngot-xao-toi-thom-ngon-dan-da-cho-bua-com-gia-08889) (`src-recipe-19`).
- **Trạng thái nghiên cứu:** `needs_review` / **QA HOLD**. Chưa tạo file `Recipe` JSON.
- **Dữ kiện nguyên bản:**
  - Khẩu phần: 2 người ăn (Cách 2; loại trừ Cách 1 dùng 1 kg cải).
  - Nguyên liệu: 500 g cải ngọt, 5 tép tỏi, 1 tsp dầu hào, 1/2 tsp muối, 1/4 tsp MSG (bột ngọt), 1 tsp hạt nêm, dầu ăn ghi "ít".
  - Bước thực hiện (**source re-check 2026-09-26**): bản primary hiện truy cập mô tả phi thơm tỏi với một ít dầu, sau đó cho cải cùng 1/2 tsp muối, 1/4 tsp bột ngọt, 1 tsp hạt nêm và 1 tsp dầu hào; xào **lửa vừa đến khi rau chín hoàn toàn**, rồi rắc ít tiêu. Bản hiện tại **không có** chuỗi thời gian “2–3 phút + 1 phút”.
  - **Source-drift note:** `docs/research/batch-B.md` trên `main` chỉ lưu các dữ kiện ổn định của cách 2 (2 người, 500 g cải, 5 tép tỏi, dầu ăn “ít”) và không lưu chuỗi nhiệt/thời gian nêu trên. Chưa có snapshot/archived S evidence chứng minh một phiên bản lịch sử khác, vì vậy dossier không coi “lửa lớn 2–3 phút + 1 phút” là dữ kiện nguồn.
- **Các điểm bất định & Blocker dữ liệu qua ADR-009, ADR-010 & Issue #72:**
  1. *Khẩu phần (`baseServings`):* ĐẠT tiêu chí ADR-010 vì nguồn có số suất xác định (2 người ăn).
  2. *Quy đổi mật độ gia vị khô — Bị chặn trực tiếp bởi ADR-009 & Giao thức M của Issue #72:*
     - 1/2 tsp muối, 1/4 tsp MSG, 1 tsp hạt nêm là các gia vị khô dạng hạt/tinh thể.
     - Theo ADR-009 (§2.3) và Issue #72, **nghiêm cấm tuyệt đối quy đổi Spoon sang Gram khi thiếu Density Evidence (loại M)**. Chỉ có cân tiểu ly 0.1g là chưa đủ để cấu thành bằng chứng mật độ; quy trình bắt buộc phải ghi nhận đầy đủ 7 tiêu chí: SKU thương mại chính xác, thìa 5 ml chuẩn, kỹ thuật đong được ghi rõ, tare/calibration, $\ge 3$ lần đo lặp lại, mean + observed range, và người đo cụ thể. Tuy nhiên M chỉ cho biết khối lượng của lượng vật chất đo bằng thìa 5 ml đã định nghĩa; nếu nguồn không có S evidence rằng `tsp` của họ là thìa đong chuẩn 5 ml, kết quả này chỉ hỗ trợ biến thể P của dự án chứ không normalize trực tiếp semantics của nguồn.
     - Lượng dầu ăn ghi "ít" là từ ngữ định tính, theo ADR-009 (§2.4) bị cấm ước lượng thành "10–15 ml". Lượng dầu đo từ cook-test là dữ liệu của biến thể dự án **P (Project Variant Data)**, không chứng minh ý định gốc của tác giả nguồn.
  3. *Hao hụt & Dạng vật lý:*
     - Tỷ lệ hao hụt nhặt rau (trimming/yield) của cải ngọt nếu chưa đo thì Schema v1 vẫn hỗ trợ hoàn toàn hợp lệ qua `edibleYield.kind = "unknown"`. Không bắt buộc ép phải đo yield nếu luồng tính toán chưa cần conversion.
     - Các mã nguyên liệu tỏi, muối, cải ngọt do tác tử đề xuất chỉ là mã ứng viên dự thảo (*draft candidate IDs*), chưa phải canonical IDs được phê duyệt.
     - Dầu hào cần xác định SKU thương mại cụ thể để thẩm định dị nguyên.
  4. *Loại bỏ claim an toàn chưa kiểm chứng:* Bỏ toàn bộ nhận định "xào lửa lớn để diệt khuẩn bề mặt" vì chưa có quy trình kiểm nghiệm vi sinh thực tế.

---

## 3. Delta-Review chuyên sâu theo ADR-009 & ADR-010 và Ma trận giải phóng

### 3.1. Bảng ma trận đối soát 3 công thức Batch 1

| Recipe | Nguồn khẩu phần | Cổng ADR-010 (Serving Protocol) | Cổng ADR-009 (Measurement Policy) | Bất định nguồn / Dữ liệu khác | Quyết định phân loại (Disposition) |
|---|---|---|---|---|---|
| **#01 Trứng luộc** | Không ghi (chỉ ghi mẻ "10 quả trứng") | **BLOCKED (FAIL)**: Thiếu số suất; cấm placeholder servings; chưa có minh chứng S (tác giả) hoặc biên bản P (Điều kiện B). | **BLOCKED (FAIL)**: Xung đột 1 tbsp vs 1 tsp (~20g); muối khô cấm quy đổi thìa sang gram khi thiếu minh chứng M. | Chanh 1 quả vs 1/2 quả; thiếu thể tích nước luộc; quy chuẩn chín đặc hoàn toàn. | **QA HOLD** / `dossier_ready` (evidence-only, 0 JSON) |
| **#02 Bánh mì ốp la** | 2 người | **PASSED (OK)**: Khẩu phần xác định từ nguồn. | **BLOCKED (FAIL)**: Gia vị "ít", hành ngò "ít" bị HOLD; thìa đong chưa có chứng cứ tiêu chuẩn. | Cà rốt thiếu định lượng trong bảng; cà chua lặp 2 dòng (cần làm rõ S, hoặc tạo biến thể P); thiếu SKU xì dầu/dầu hào. | **QA HOLD** / `dossier_ready` (evidence-only, 0 JSON) |
| **#19 Cải ngọt xào tỏi** | 2 người | **PASSED (OK)**: Khẩu phần xác định từ nguồn. | **BLOCKED (FAIL)**: Muối 1/2 tsp, MSG 1/4 tsp, hạt nêm 1 tsp thiếu density evidence (M); dầu ăn "ít" cấm ước lượng (P). | Thiếu SKU dầu hào; `edibleYield.kind = "unknown"` hợp lệ; mã AGY chỉ là gợi ý dự thảo. | **QA HOLD** / `dossier_ready` (evidence-only, 0 JSON) |

### 3.2. Tuyên bố nguyên tắc cốt lõi (Core Invariant)

> **Việc ban hành và merge ADR-009 cùng ADR-010 KHÔNG tự động giải phóng bất kỳ công thức nào khỏi trạng thái QA HOLD.**
>
> Hai ADR này đóng vai trò xác lập **cơ chế pháp lý và điều kiện kỹ thuật cần và đủ** để các tác tử biết chính xác điều kiện nào cần thỏa mãn trước khi một công thức được phép chuyển từ hồ sơ nghiên cứu Markdown (`dossier`) sang file dữ liệu `Recipe` JSON v1. Mọi nỗ lực vội vàng tạo file JSON khi chưa có bằng chứng thực tế đều vi phạm trực tiếp các quyết định kiến trúc đã ban hành.

### 3.3. Kế hoạch hành động giải phóng từng công thức theo Issue #72 (P4-EVIDENCE-01 Framework)

Mọi hoạt động tháo gỡ trạng thái HOLD cho Batch 1 bắt buộc phải tuân thủ nghiêm ngặt khung phân loại chứng cứ ba thành phần theo Issue #72:

#### A. Đối với Công thức #01 (`recipe-01-trung-luoc`):
1. **Minh chứng loại S (Source Clarification — Ưu tiên):**
   - Thu thập tài liệu làm rõ ý định tác giả từ Điện máy XANH: số người ăn dự kiến cho mẻ 10 quả trứng; làm rõ xung đột định lượng muối (1 tbsp vs 1 tsp) và chanh (1 quả vs 1/2 quả).
2. **Minh chứng loại P (Project Cook-Test / Editorial Variant — Phương án thực nghiệm):**
   - Nếu không có minh chứng S, tiến hành quy trình nấu thử và lập **Biên bản thử nghiệm bếp / hiệu đính (Cook-Test / Editorial Record)** theo đúng **Điều kiện B của ADR-010**:
     * *Danh tính người thực hiện/thẩm định:* Họ tên cá nhân được định danh rõ ràng kèm chức danh / vai trò cụ thể trong dự án (ví dụ: reviewer, editor ẩm thực, người nấu thử nghiệm; tuyệt đối không dùng nhãn ẩn danh "Agent", "AI", hay "Protocol").
     * *Thời điểm thực hiện:* Ngày thẩm định chính xác (`YYYY-MM-DD`).
     * *Tiêu chí chia khẩu phần cụ thể:* Xác lập dựa trên kết quả phục vụ thực tế của buổi cook-test (ví dụ: khối lượng ăn được tính bằng gram/suất hoặc số đơn vị thành phẩm cho bữa ăn xác định; tuyệt đối không tự ý gieo sẵn định mức trước khi thử nghiệm thực tế).
     * *Liên kết biến thể duy nhất:* Biên bản chỉ áp dụng cho mẻ luộc trứng gà nguyên vỏ biến thể #01.
   - Thử nghiệm lượng muối và chanh thêm vào nước luộc để ghi nhận định lượng ổn định cho biến thể của dự án (loại P).
3. **Minh chứng loại M (Measurement Evidence):**
   - Nếu muốn biểu diễn **lượng thìa của nguồn** bằng gram, ngoài M evidence còn phải có S evidence xác nhận nguồn dùng thìa đong chuẩn tương ứng. Nếu không có S evidence về semantics dụng cụ, phép cân bằng thìa 5 ml chỉ được dùng để định nghĩa **biến thể P của dự án**, không phải để tuyên bố lượng gram tương đương của nguồn.
   - Mọi phép đo mật độ phải tuân thủ đúng giao thức M quy định tại Issue #72.
4. **AGY:**
   - Khảo sát và chuẩn bị mã ứng viên dự thảo (*draft candidate*) `egg-chicken-raw-whole` để thẩm định độc lập.

#### B. Đối với Công thức #02 (`recipe-02-banh-mi-op-la`):
1. **Minh chứng loại S (Source Clarification — Ưu tiên hàng đầu):**
   - Đối chiếu tư liệu gốc từ Điện máy XANH để làm rõ:
     * 2 dòng cà chua là lỗi in lặp (dùng 1 trái) hay chủ đích dùng 2 trái (1 xào sốt, 1 ăn kèm).
     * Định lượng cà rốt trong bước xào ban đầu tác giả dự kiến là bao nhiêu.
2. **Minh chứng loại P (Project-Tested Derivative — Phương án thay thế có kiểm soát):**
   - Nếu nguồn S không có thông tin phản hồi, dự án phát triển một **biến thể do dự án kiểm nghiệm (project-tested derivative / variant)**:
     * Bổ sung định lượng thực nghiệm cho cà rốt và xác định số lượng cà chua sử dụng trong biến thể này.
     * Đo thể tích dầu ăn, xì dầu, dầu hào cụ thể; loại bỏ các từ ngữ định tính "gia vị ít".
     * Ghi nhận minh bạch trong hồ sơ và metadata đây là biến thể của dự án (P), tuyệt đối không tuyên bố rằng nguồn gốc Điện máy XANH ban đầu đã có định lượng như vậy.
3. **AGY & SKU Clearance:**
   - Thu thập nhãn commercial SKU thương mại cụ thể cho xì dầu và dầu hào (kèm thành phần dị nguyên `soy`, `wheat`, `mollusc`).
   - Các mã nguyên liệu bánh mì, khoai tây, cà chua, hành tím, tỏi chỉ lưu hành ở dạng mã ứng viên dự thảo (*draft candidate IDs*) cho đến khi được AGY chính thức ban hành.

#### C. Đối với Công thức #19 (`recipe-19-cai-ngot-xao-toi`):
1. **Minh chứng loại M — Giao thức đo mật độ gia vị khô (Measurement Evidence M Protocol theo Issue #72):**
   - Cân tiểu ly chính xác $0.1\text{g}$ chỉ là dụng cụ đo lường, không tự nó cấu thành bằng chứng mật độ hoàn chỉnh.
   - Quy trình đo lường mật độ cho muối ăn tinh iod, bột ngọt (MSG), và hạt nêm bắt buộc phải ghi nhận đầy đủ 7 tiêu chí theo Issue #72:
     1. *SKU thương mại chính xác & Dạng vật lý:* Ghi rõ nhãn hiệu, nhà sản xuất, barcode/SKU, dạng hạt/tinh thể của từng gia vị.
     2. *Dụng cụ thìa chuẩn:* Sử dụng bộ thìa đong tiêu chuẩn dung tích chính xác $5\text{ ml}$ (chuẩn quốc tế theo ADR-009).
     3. *Phương pháp đong:* Ghi rõ kỹ thuật gạt phẳng miệng thìa (*level spoon*) hay nén chặt (*packed*).
     4. *Quy trình cân:* Biên bản tare cân về $0.0\text{g}$, kiểm tra hiệu chuẩn (*calibration verification*).
     5. *Dữ liệu thô lặp lại:* Tối thiểu **3 lần đo độc lập** (*raw trials* $m_1, m_2, m_3$).
     6. *Kết quả thống kê:* Tính giá trị trung bình (*mean*) kèm **khoảng dao động quan sát được** (*observed range*). Không gọi đây là “sai số/uncertainty” nếu chưa có phân tích bất định đo lường riêng.
     7. *Biên bản thực hiện:* Danh tính người thao tác đo và ngày thực hiện (`YYYY-MM-DD`).
   - Biên bản đo lường được lưu trữ tại `docs/research/` hoặc `docs/qa/` làm Measurement Evidence M cho đúng SKU/form/kỹ thuật. Để dùng M nhằm normalize **lượng thìa của nguồn**, phải có thêm S evidence xác nhận nguồn dùng thìa đong chuẩn tương ứng; nếu không, kết quả chỉ được dùng trong biến thể P do dự án định nghĩa.
2. **Minh chứng loại P (Project Cook-Test Data):**
   - Đo thể tích dầu ăn thực tế (bằng ml) cần thiết để phi tỏi và xào chín 500 g cải ngọt trong buổi cook-test của dự án. Ghi nhận đây là dữ liệu biến thể dự án (P), không chứng minh ý định của tác giả nguồn.
   - Về tỷ lệ hao hụt nhặt rau (trimming): Schema v1 cho phép khai báo `edibleYield.kind = "unknown"` một cách hoàn toàn hợp lệ. Không bắt buộc phải đo yield nếu luồng tính toán chưa đòi hỏi quy đổi khối lượng ăn được.
3. **AGY & SKU Clearance:**
   - Thu thập nhãn commercial SKU thương mại cho dầu hào.
   - Rà soát các mã ứng viên dự thảo (*draft candidate IDs*) cho cải ngọt, tỏi tép, muối tinh, bột ngọt, hạt nêm.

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


# P4 — Hồ sơ kiểm toán & Chuẩn hóa nội dung Batch 1 (Reworked)
**Trọng tâm:** 3 công thức ứng viên: **#01 Trứng luộc**, **#02 Bánh mì trứng ốp la**, **#19 Cải ngọt xào tỏi**  
**Cơ sở pháp lý & kỹ thuật:** `AGENTS.md`, `RULE[user_global]`, Schema v1 (`schemas/contract.schema.json`), Ma trận khắc phục `docs/qa/recipe-remediation-matrix-20260921.md`, Issue #12 (comment 5826898573 & 5828036624).

---

## 1. Nguyên tắc cốt lõi thực thi

1. **Không ép dữ liệu sang gram (Quantity Semantics):**
   - Giữ nguyên đơn vị gốc của nguồn khi schema hỗ trợ: Trứng (`piece`), Bánh mì (`piece`), Cà chua quả (`piece`), Khoai tây củ (`piece`), Hành tím củ (`piece`), Tỏi tép (`piece`).
   - Tuyệt đối không tự suy diễn trọng lượng trung bình (ví dụ: không ép trứng $= 55\text{g} - 60\text{g}$ hay cà chua $= 100\text{g}$ khi nguồn chỉ ghi quả/trái).
   - Đơn vị thìa cà phê (`tsp`) hoặc thìa canh (`tbsp`) trong gia vị được quy đổi sang `ml` hoặc `g` theo thể tích chuẩn phòng bếp ($1\text{ tsp} \approx 5\text{ ml}$, $1\text{ tbsp} \approx 15\text{ ml}$), đồng thời ghi chú rõ ràng văn bản gốc và đặt `scaling: "review"`.
2. **Bảo toàn trung thực danh sách nguyên liệu và phương pháp gốc (Single-Variant Fidelity):**
   - Không gọt bỏ nguyên liệu phụ hay gia vị của nguồn (khoai tây, hành tím, tỏi, dầu ăn, xì dầu, dầu hào, muối, hạt nêm, bột ngọt) chỉ để JSON trông ngắn gọn.
   - Giữ nguyên phương pháp nấu của nguồn gốc (ví dụ chiên trứng 2–3 phút); không tự ý sửa thành "đậy vung chín kỹ" trong lời dẫn phương pháp, mà cảnh báo đầy đủ nguy cơ an toàn thực phẩm (Salmonella, yêu cầu nhiệt độ tâm $\ge 71^\circ\text{C}$ theo tiêu chuẩn SAFE-1) vào trường `foodSafetyNotes`.
3. **Phân quyền và chứng chỉ An toàn thực phẩm (`safetyReview`):**
   - Tài liệu tham khảo kỹ thuật (như FoodSafety.gov `SAFE-1`) là tài liệu đối chiếu (citation), **không phải reviewer có chứng chỉ thực tế**.
   - Khi chưa có chuyên gia an toàn thực phẩm thực tế ký duyệt, trường `safetyReview` bắt buộc phải là `null`.
   - Trạng thái công thức ở giai đoạn nghiên cứu là `status: "researched"`, không được tự ý nâng lên `verified` hay `published`.
4. **Quyền tác giả và ngôn ngữ độc lập (Rights & Original Wording):**
   - Toàn bộ lời văn hướng dẫn, mô tả bước và lưu ý an toàn được **biên soạn độc lập 100%**, không sao chép nguyên văn câu từ của nguồn thứ ba.
5. **Quy trình 7 cổng (7-Gate Lifecycle):**
   $$\text{Variant Lock} \longrightarrow \text{Quantity Semantics} \longrightarrow \text{Allergen Evidence} \longrightarrow \text{Safety Review} \longrightarrow \text{Rights/Original Wording} \longrightarrow \text{JSON Schema v1} \longrightarrow \text{Owner Publication Gate}$$

---

## 2. Kiểm toán chi tiết từng công thức & Xử lý phản hồi từ Owner

---

### Công thức #01: Trứng Luộc (`recipe-01-trung-luoc`)

#### Cổng 1 — Variant Lock
- **Nguồn primary:** [Điện máy XANH — luộc trứng gà](https://www.dienmayxanh.com/vao-bep/cach-luoc-trung-ga-ngon-dung-thoi-gian-va-nhiet-do-de-boc-vo-23630) (`src-recipe-01`).
- **Khóa biến thể:** Phương pháp luộc 10 quả trứng gà trong nước sôi lăn tăn có muối và chanh hỗ trợ bóc vỏ.
- **Khẩu phần & Xử lý phản hồi kiểm toán:**
  - Nguồn ghi: *"cho 10 quả trứng"* mà không ghi số người ăn.
  - Ma trận QA lưu ý: *10 quả không phải 10 suất ăn*.
  - **Khắc phục:** Bản nháp trước tự gán `baseServings: 5` (dựa trên giả định 2 quả/người) đã bị loại bỏ vì là số liệu không có chứng cứ. Để đảm bảo tính toán tuyến tính trong hệ thống allocation ($1\text{ quả} = 1\text{ unit}$), tạm ghi nhận `baseServings: 10` (tương ứng 1 quả/suất kỹ thuật tối thiểu) kèm giải trình minh bạch trong `scalingNotes`: đây là mốc kỹ thuật mẻ 10 quả, cần biên tập viên và bếp thử nghiệm xác định số suất ăn thực tế.
  - `minServings: 1`, `maxServings: 20`.
  - `mealTypes: ["breakfast", "lunch", "dinner", "snack"]`.

#### Cổng 2 — Quantity Semantics
- **Nguyên liệu chính:**
  - `egg-chicken-raw`: 10 quả (`value: 10, unit: "piece"`). Giữ nguyên `piece`, không ép sang gram.
- **Bảo toàn và giải trình xung đột muối/chanh:**
  - Nguồn có mâu thuẫn: bảng nguyên liệu ghi *1 quả chanh* và *1 tbsp muối*; bước thực hiện ghi *1/2 quả chanh* và *1 tsp muối (~20g)*.
  - **Khắc phục:** Không loại bỏ muối và chanh khỏi JSON như bản nháp cũ. Đưa cả 2 vào danh sách nguyên liệu với `role: "seasoning"`, `scaling: "review"`, `required: false`:
    - `lime-fresh`: 1 quả (`value: 1, unit: "piece"`).
    - `salt-table`: 20 g (`value: 20, unit: "g"` theo chú thích bước của nguồn).
    - Ghi chú rõ ràng trong bước và `scalingNotes` về xung đột định lượng và vai trò hỗ trợ bóc vỏ của muối/chanh.

#### Cổng 3 — Allergen Evidence
- **Dị nguyên dương tính:** `egg` (trứng gà).
- **Trạng thái:** `allergenStatus: "unknown"`, `allergenTags: ["egg"]`. Không tuyên bố âm tính với các dị nguyên khác.

#### Cổng 4 — Food-Safety Review
- **Nhiệt độ & thời gian:** Luộc 9–10 phút nước sôi lăn tăn để trứng chín hoàn toàn cả lòng trắng và lòng đỏ (đạt $\ge 71^\circ\text{C}$ theo khuyến nghị SAFE-1), loại bỏ vi khuẩn *Salmonella enteritidis*.
- **Reviewer:** `safetyReview: null` (SAFE-1 là citation, chưa có reviewer cá nhân ký duyệt).
- **Trạng thái:** `status: "researched"`, `reviewedBy: null`, `reviewedAt: null`.

#### Cổng 5 — Rights & Original Wording
- Biên soạn 3 bước độc lập 100%: Chuẩn bị trứng và nồi luộc (`step-prep-eggs`), Luộc trứng trong nước sôi lăn tăn (`step-boil-eggs`), Làm nguội và bóc vỏ trứng (`step-cool-and-peel`).

---

### Công thức #02: Bánh Mì Trứng Ốp La (`recipe-02-banh-mi-op-la`)

#### Cổng 1 — Variant Lock
- **Nguồn primary:** [Điện máy XANH — bánh mì trứng ốp la](https://www.dienmayxanh.com/vao-bep/cach-lam-banh-mi-trung-op-la-ngon-an-sang-kieu-moi-day-du-23491) (`src-recipe-02`).
- **Khẩu phần:** 2 người ăn (`baseServings: 2`, `minServings: 1`, `maxServings: 6`).

#### Cổng 2 — Quantity Semantics & Phục hồi đầy đủ nguyên liệu
- **Khắc phục phản hồi kiểm toán:**
  - Bản nháp cũ tự ý thêm "100 g cà chua" và loại bỏ khoai tây, hành tím, tỏi, cà rốt, dầu ăn, xì dầu, dầu hào.
  - Bản mới phục hồi toàn bộ nguyên liệu theo nguồn [A02-1]:
    1. `egg-chicken-raw`: 5 quả (`value: 5, unit: "piece"`). Giữ nguyên `piece`.
    2. `bread-wheat-baguette`: 2 ổ (`value: 2, unit: "piece"`).
    3. `tomato-whole-fresh`: 1 quả (`value: 1, unit: "piece"`). Giữ đúng `piece`, ghi chú bảng nguồn lặp 2 dòng 1 trái.
    4. `potato-fresh-raw`: 1 củ (`value: 1, unit: "piece"`).
    5. `shallot-fresh`: 2 củ (`value: 2, unit: "piece"`).
    6. `garlic-clove-fresh`: 3 tép (`value: 3, unit: "piece"`).
    7. `cooking-oil-refined`: 15 ml (`value: 15, unit: "ml"` tương đương 1 tbsp xào).
    8. `soy-sauce`: 2.5 ml (`value: 2.5, unit: "ml"` tương đương 1/2 tsp, `role: "seasoning"`, `scaling: "review"`).
    9. `oyster-sauce`: 2.5 ml (`value: 2.5, unit: "ml"` tương đương 1/2 tsp, `role: "seasoning"`, `scaling: "review"`).
  - Khoảng trống cà rốt (có ở bước xào nhưng thiếu trong bảng nguyên liệu) và hành ngò ("ít") được ghi nhận trung thực vào hướng dẫn bước và `scalingNotes`.

#### Cổng 3 — Allergen Evidence
- **Dị nguyên dương tính:**
  - `egg`: từ trứng gà.
  - `wheat`: từ bánh mì baguette lúa mì.
  - `soy`, `wheat`, `mollusc`: từ nước tương và dầu hào tùy nhãn SKU thương mại.

#### Cổng 4 — Food-Safety Review
- **Khắc phục phản hồi kiểm toán về phương pháp:**
  - Không thay đổi phương pháp chiên 2–3 phút của nguồn thành "đậy nắp chín kỹ". Giữ nguyên mô tả bước chiên 2–3 phút theo nguồn.
  - Đưa cảnh báo an toàn thực phẩm rõ ràng vào `foodSafetyNotes`: Nêu rõ phương pháp chiên 2–3 phút tạo trứng lòng đào; theo chuẩn SAFE-1 món trứng cần đạt nhiệt độ tâm $\ge 71^\circ\text{C}$ để tiêu diệt Salmonella; người già, trẻ nhỏ và phụ nữ mang thai không nên dùng.
- **Reviewer:** `safetyReview: null`, `status: "researched"`.

---

### Công thức #19: Cải Ngọt Xào Tỏi (`recipe-19-cai-ngot-xao-toi`)

#### Cổng 1 — Variant Lock
- **Nguồn primary:** [Điện máy XANH — cải ngọt xào tỏi, cách hai](https://www.dienmayxanh.com/vao-bep/cach-lam-cai-ngot-xao-toi-thom-ngon-dan-da-cho-bua-com-gia-08889) (`src-recipe-19`).
- **Khóa biến thể:** Cách 2 (500 g cải ngọt, 2 người ăn; loại trừ Cách 1 dùng 1 kg cải).
- **Khẩu phần:** `baseServings: 2`, `minServings: 1`, `maxServings: 6`.

#### Cổng 2 — Quantity Semantics & Chuẩn hóa tỏi tép + gia vị nguồn
- **Khắc phục phản hồi kiểm toán:**
  - Thay thế `garlic-fresh` mơ hồ bằng `garlic-clove-fresh` (`form: "fresh-raw-clove-peeled-or-unpeeled"`, `unit: "piece"`): 5 tép tỏi rõ ràng.
  - Phục hồi toàn bộ định lượng gia vị của nguồn Cách 2 thay vì ghi "nêm chút...":
    1. `choy-sum-fresh`: 500 g (`value: 500, unit: "g"`).
    2. `garlic-clove-fresh`: 5 tép (`value: 5, unit: "piece"`).
    3. `oyster-sauce`: 5 ml (`value: 5, unit: "ml"`, tương đương 1 tsp). `role: "seasoning"`, `scaling: "review"`.
    4. `salt-table`: 2.5 g (`value: 2.5, unit: "g"`, tương đương 1/2 tsp). `role: "seasoning"`, `scaling: "review"`.
    5. `monosodium-glutamate`: 1 g (`value: 1, unit: "g"`, tương đương 1/4 tsp). `role: "seasoning"`, `scaling: "review"`.
    6. `seasoning-powder`: 4 g (`value: 4, unit: "g"`, tương đương 1 tsp). `role: "seasoning"`, `scaling: "review"`.
  - Dầu ăn ghi "ít" ở nguồn được ghi chú rõ trong hướng dẫn và `scalingNotes` là khoảng trống chưa định lượng chính xác (ước lượng tối thiểu 10–15 ml để phi tỏi và xào 500g rau).

#### Cổng 3 — Allergen Evidence
- `allergenStatus: "unknown"`. Dầu hào có thể chứa chiết xuất hàu (`mollusc`), đậu nành (`soy`), lúa mì (`wheat`). Hạt nêm tùy nhãn có thể chứa protein thủy phân.

#### Cổng 4 — Food-Safety Review
- Sơ chế rửa sạch từng bẹ rau dưới vòi nước chảy để trôi đất cát. Xào lửa lớn để diệt khuẩn bề mặt và giữ độ giòn.
- `safetyReview: null`, `status: "researched"`.

---

## 3. Danh mục nguyên liệu bổ sung (11 files mới)

| File | Tên tiếng Việt | Unit | Form | Dị nguyên | Nguồn |
|---|---|---|---|---|---|
| `garlic-clove-fresh.json` | Tỏi tép tươi | piece | `fresh-raw-clove-peeled-or-unpeeled` | unknown | #02, #19 |
| `lime-fresh.json` | Chanh tươi nguyên quả | piece | `fresh-whole-raw-lime` | unknown | #01 |
| `salt-table.json` | Muối ăn tinh | g (kg) | `dry-fine-grain-uniodized-or-iodized` | unknown | #01, #19 |
| `tomato-whole-fresh.json` | Cà chua tươi nguyên trái | piece | `fresh-whole-raw-fruit-size-unspecified` | unknown | #02 |
| `potato-fresh-raw.json` | Khoai tây tươi nguyên củ | piece | `fresh-whole-raw-tuber-size-unspecified` | unknown | #02 |
| `shallot-fresh.json` | Hành tím tươi nguyên củ | piece | `fresh-whole-raw-bulb-size-unspecified` | unknown | #02 |
| `cooking-oil-refined.json` | Dầu ăn thực vật tinh luyện | ml (l) | `refined-liquid-cooking-oil` | unknown | #02, #19 |
| `soy-sauce.json` | Nước tương (xì dầu) | ml (l) | `liquid-fermented-soy-sauce` | soy, wheat | #02 |
| `oyster-sauce.json` | Dầu hào | ml (l) | `viscous-sauce-oyster-extract` | mollusc, soy, wheat | #02, #19 |
| `monosodium-glutamate.json` | Bột ngọt (mì chính) | g (kg) | `dry-crystalline-powder` | unknown | #19 |
| `seasoning-powder.json` | Hạt nêm thịt hoặc rau củ | g (kg) | `dry-granulated-seasoning-powder` | unknown | #19 |

---

## 4. Trạng thái kiểm chứng kỹ thuật & Cổng phát hành

- **Xác thực toàn vẹn tham chiếu chéo (`npm run validate:content`):**
  - Đảm bảo 100% nguyên liệu trong các công thức đều tồn tại trong `content/ingredients/`.
  - Đảm bảo toàn bộ `sourceIds` liên kết khớp với `content/sources.json`.
  - Đảm bảo mọi `role: "seasoning"` đều có `scaling: "review"`.
  - Đảm bảo các đơn vị sử dụng hoàn toàn tương thích thứ nguyên (`allowedUnits`).
- **Fail-closed intact:** `src/data/defaultCatalog.ts` tiếp tục giữ 0 công thức public cho đến khi Project Owner phê duyệt publication manifest chính thức.

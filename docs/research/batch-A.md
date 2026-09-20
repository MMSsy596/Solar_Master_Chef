# Solar Master Chef — nghiên cứu Batch A (#01–10)

**Cập nhật:** 2026-09-21. **Owner:** Research A; [PR #7](https://github.com/MMSsy596/Solar_Master_Chef/pull/7), Issue #4. Đã đối chiếu main `19fe4c85cc61a5f36bc95770b6e78f2ee251b0f5`, T02 v1 merge PR #19, QA [PR #29](https://github.com/MMSsy596/Solar_Master_Chef/pull/29) HEAD `5061a9d0c3c58db2a5c3c4429ecaec307e764480`, AGY data [PR #30](https://github.com/MMSsy596/Solar_Master_Chef/pull/30) HEAD `888f6eb45a9f109b6f1066b2c50cfac16aac14e8`. Chỉ nghiên cứu Markdown, không sửa content/schema/QA/board hoặc batch B/C. **10/10 hồ sơ; 3 blocked (#03/#04/#08), 7 needs_review; QA HOLD 10/10; 0 verified, 0 published.**

`DIRECT_OPEN` = đã mở được URL ở lượt được ghi; `INDEX_ONLY` = nội dung tra cứu tìm được nhưng URL trực tiếp mở lỗi, không khẳng định HTTP 404; `COMPARATOR` = công thức/biến thể khác, không lấy lượng, suất, nhiệt, thời gian bù vào primary. Lượt 20/09/2026 và lượt 21/09/2026 phân biệt trong source register. Không bịa số suất, piece/gói/chén→g, g↔ml, khối lượng sống→chín, yield mua→ăn, kcal, chứng cứ SKU/dị ứng âm tính hoặc quyền ảnh.

## Ma trận QA và người xử lý

| # / recipe_id | Research; QA | Dữ kiện cần reviewer chốt |
|---|---|---|
| 01 `trung-luoc` | needs_review; HOLD | 10 quả không bằng 10 suất; muối bảng 1 tbsp khác bước 1 tsp; chanh/cỡ trứng và mức chín. A+QA. |
| 02 `banh-mi-op-la` | needs_review; HOLD | Cà rốt có trong bước thiếu lượng; lòng đào chưa được duyệt; SKU bánh/xì dầu/dầu hào. A+AGY+QA. |
| 03 `chao-thit-bam` | **blocked; HOLD** | FPT không số suất, có 15 ml rượu; phương án BlueStone không rượu nhưng đầu bài ghi 2–4 người cho hai cách, chưa xác nhận suất riêng. A+Owner+QA. |
| 04 `chao-ga` | **blocked safety; HOLD** | Gà chỉ nấu tiếp khoảng hai phút, không chứng minh 74°C tâm; nước/dầu/bột ngô không định lượng. A+QA. |
| 05 `mi-xao-rau` | needs_review; HOLD | INDEX_ONLY; 2 tbsp dầu **hoặc** hai gói dầu mì, không biết ml/gói; SKU/g/gói và cải bẹ xanh. A+AGY. |
| 06 `com-rang-trung` | needs_review; HOLD | Ba chén cơm CHÍN chưa rõ g/chén, điều kiện làm lạnh và tồn an toàn. A+QA. |
| 07 `xoi-dau-xanh` | needs_review; **HOLD** | Nếp 500 g/đậu 150 g; đậu whole hay split; hai lượt hấp chưa có phương án an toàn qua đêm. A+AGY+QA. |
| 08 `khoai-lang-hap` | **blocked quantity; HOLD** | Primary năm phần “vài củ”; comparator 1 kg không có số suất/yield; thiếu g mua/g ăn. A+QA. |
| 09 `trung-chien-ca-chua` | needs_review; HOLD | INDEX_ONLY, trứng gà hoặc vịt, nhóm gia vị 10 g chưa phân, chưa chứng minh chín cuối và quyền ảnh đa chủ thể. A+AGY+QA. |
| 10 `dau-phu-sot-ca` | needs_review; HOLD | Đậu đã chiên khác đậu trắng; MSG 2 tsp bảng/0,5 tsp bước; g/miếng không rõ. A+AGY+QA. |

## Hồ sơ chính, đối chiếu và khoảng trống dữ liệu

### 01 `trung-luoc`

Primary [A01-1] Điện máy XANH, biên tập Nguyễn Cao Kiều Mi 10/12/2025, DIRECT_OPEN ở nghiên cứu trước. Bảng 10 trứng gà/1 chanh/muối 1 tbsp; bước ghi muối 1 tsp. Thời gian chuẩn bị 5 phút, nấu 10 phút không xác nhận cho mọi cỡ hoặc bằng chứng 10 suất. Phác thảo chưa thử: dùng nồi, nấu trứng và chỉ xem chín kỹ khi lòng trắng/lòng đỏ đông đặc theo [SAFE-1], không dùng mẹo đũa/màu. Đầu vào `egg-chicken-raw`, trứng luộc output; chanh lime/lemon unknown, edible grams và rights unknown. Dị nguyên trứng là hazard dương tính, không suy an toàn với dị nguyên khác.

### 02 `banh-mi-op-la`

Primary [A02-1] Điện máy XANH, Nguyễn Cao Kiều Mi 17/11/2025, DIRECT_OPEN lịch sử, **2 người**: 5 trứng, 2 ổ bánh, 1 cà chua, 1 khoai tây, 2 củ hành, 3 tép tỏi, hành/ngò/xì dầu/dầu hào/dầu và gia vị “ít”. Cà rốt ở bước thiếu lượng bảng; nguồn gợi lòng đào 2–3 phút nhưng không chứng nhận độ chín. Phác thảo xào rau, làm chín trứng theo reviewer rồi kẹp bánh là chưa thử bếp. ID `egg-chicken-raw`, `tomato-fresh-raw`; bánh mì đúng loại/SKU, loại hành, g/ổ và lượng gia vị unknown. Trứng/lúa mì là hazard; soy/wheat trong xì dầu và nhuyễn thể dầu hào tùy nhãn, không có SKU clearance.

### 03 `chao-thit-bam` — BLOCKED

**Primary [A03-1] FPT Shop, DIRECT_OPEN lượt đầu; lượt mới chỉ index:** AGY thấy byline Hải Phạm nhưng ngày tuyệt đối chưa xác định. Biến thể không trứng, **không có số suất**; một mẻ dùng heo bằm 150 g (cut vai hoặc thăn chưa chọn), gạo tẻ 100 g, nước 500 ml có thể tăng, xì dầu nhạt 15 ml, **rượu nấu ăn 15 ml**, dầu mè 7 ml, dầu ăn 30 ml, hành tây 1/2 củ, tiêu một nhúm, muối/rau thơm “ít”. Bước ghi hành tây 50 g nhưng chưa chứng minh 1/2 củ=50 g.

**Comparators không ghép lượng:** [A03-2] Tiki dùng thịt 100 g, gạo một bát và cà rốt một củ, suất unknown; [A03-3] DMX có trứng là biến thể khác (hai người). [A03-4] BlueStone: bài gồm cháo sườn và thịt bằm, tiêu đề chung 2–4 người chưa phân riêng; phần cháo bằm có thịt heo 150 g, gạo tẻ 100 g, nếp 20 g tùy chọn, cà rốt 1/2 củ, hành tím hai củ, dầu 1 tbsp, nước 1–1,2 lít, gia vị vừa đủ; không thấy trứng/rượu ở biến thể này. Đây là **phương án thay toàn bộ công thức**, không dùng suất/nước của nó điền FPT.

Reviewer chọn FPT (Owner chốt chính sách rượu) hoặc BlueStone không rượu; từng phương án vẫn phải có số suất riêng hoặc kết quả cân/thử bếp được kiểm duyệt. Nấu thịt xay theo [SAFE-1], không chuyển lời khuyên rửa thịt sống BlueStone gây nguy cơ nhiễm chéo [SAFE-3]. Xì dầu/dầu mè/seasoning cần nhãn SKU; tín hiệu soy/wheat/sesame không là clearance. V1 buộc `Recipe.baseServings`, **không tạo JSON**.

### 04 `chao-ga` — BLOCKED SAFETY

**Primary [A04-1] DMX**, biên tập Đoàn Huỳnh Bảo Duy 23/05/2023, DIRECT_OPEN lượt trước và lần task này; **2 người:** gạo 100 g không rõ tẻ/nếp, ức gà 50 g, nấm hương khô 5 g, xà lách 3 lá, gừng 3 lát, nhóm muối/đường/hạt nêm 10 g chưa chia. Bước thêm **nước unknown ml, dầu unknown ml, bột ngô unknown g**. Cho gà sống vào cháo đang Warm, thêm nấm, nấu khoảng hai phút mà không đo tâm. Thời gian này **không chứng minh thịt đạt 74°C**.

Comparators: [A04-2] gà nguyên con/gỏi 4–6 người khác món; [A04-3] CET hai cách dùng gạo/gà/nấm 200/200/10 g hoặc 100/50/5 g, nước và nhiệt tâm vẫn thiếu; [A04-4] Điện máy Chợ Lớn DIRECT_OPEN lượt mới, cùng 100/50/5 g và hai người, chia muối 1 tsp/hạt nêm 1 tsp/đường 0,5 tsp, nói nước tỷ lệ 1:6–8 nhưng văn bản/phương pháp rất giống DMX nên **chưa chứng minh độc lập**; vẫn có rửa gà/nấu hai phút, thiếu bột ngô/dầu. Không điền tỷ lệ, nước/gia vị hoặc phương pháp comparator vào primary.

Đề xuất reviewer thử riêng: mua đúng `chicken-breast-raw` với da/xương/form phải xác định, dụng cụ sống/chín riêng, không rửa gà sống, dùng nhiệt kế đo phần tâm dày nhất **≥74°C/165°F** theo [SAFE-1], không coi Warm/2 phút/màu là phép đo; ghi người/ngày/nồi/cách chế biến/số đo. Xác định loại gạo, định lượng nước/dầu/bột ngô và tách nhóm gia vị từ nguồn hợp lệ hoặc thử bếp; vẫn blocked, chưa thử/duyệt.

### 05 `mi-xao-rau` — INDEX_ONLY

Primary [A05-1] DMX, bài hiện tiêu đề “3 cách” dù slug `2-cach`, chỉ dùng cách 1; open timeout cả QA #29 và lượt này. Theo index: **2 người**, 2 gói mì chưa rõ SKU/g, cải **bẹ xanh** 400 g, 4 hành tím, dầu hào 1 tbsp, dầu ăn **2 tbsp HOẶC hai gói dầu mì**, muối/hạt nêm/tiêu “ít”; bước ghi hạt nêm 1 tsp và tiêu 0,5 tsp. Hai nhánh dầu loại trừ, không quy đổi ml/gói=tbsp hoặc tính cả hai. Trứng ốp la chỉ garnish tùy chọn trong primary.

Comparator [A05-2] FPT Shop INDEX_ONLY/cache miss dù cùng mì/cải/hành đã đưa trứng ốp vào bảng nguyên liệu, không chính xác một biến thể. Các mirror gần trùng lời DMX chưa có chứng cứ độc lập/permission. Candidate cải bẹ xanh `mustard-greens-fresh` KHÁC `choy-sum-fresh` cải ngọt; AGY cần SKU mì từng gói/nêm/dầu, nhãn dầu hào, g/gói và dị nguyên lúa mì/nhuyễn thể/khác theo nhãn. Không tự mã hóa hai lựa chọn bằng một số lượng JSON.

### 06 `com-rang-trung`

Primary [A06-1] DMX/Đoàn Huỳnh Bảo Duy 03/05/2021, DIRECT_OPEN nghiên cứu trước: **3 người**, 3 chén cơm nguội **đã chín**, 2 trứng, hành lá một nhánh, hành tím một củ, nước mắm 1 tbsp, dầu 2 tbsp, hạt nêm/tiêu ít, thời gian 10 phút chuẩn bị/15 phút nấu. `rice-cooked` khác gạo khô, g/chén và conversion raw→cooked unknown.

[SAFE-4] HealthyWA DIRECT_OPEN và [SAFE-5] FSANZ chỉ ra nguy cơ *Bacillus cereus* khi cơm/tinh bột đã nấu bảo quản sai; hâm/rang lại và mùi/vẻ không chứng minh hết độc tố. Chỉ sử dụng lô có lịch sử làm nguội/giữ lạnh an toàn xác thực; tồn `unknown/unsafe` không phân bổ như `safe`. Phác thảo rang trứng chín theo [SAFE-1] chưa thử; nguy cơ trứng/cá nước mắm theo thành phần, SKU seasoning và rights ảnh chưa có.

### 07 `xoi-dau-xanh` — QA HOLD, không dùng overnight mặc định

Primary [A07-1] DMX/Bùi Kim Tuyền 08/04/2025, DIRECT_OPEN nghiên cứu cũ, **3–4 người**, nếp 500 g, đậu 150 g, muối 1 tsp; cho lựa chọn đậu nguyên đãi vỏ hoặc đậu cà vỏ, **mua một form**. Ngâm khoảng sáu giờ, hấp lượt một 30 phút, nguội khoảng 40 phút rồi hấp lượt hai 20 phút; site còn gợi ý làm tối/hấp sáng nhưng không có hướng dẫn bảo quản lạnh xuyên đêm. Comparator [A07-2] Điện máy Chợ Lớn 4–5 người dùng 500 g nếp/**200 g đậu đã cà**, muối 0,5 tsp, dầu/mỡ gà 2 tbsp; khác biến thể nên không ghép 200 g vào primary.

[SAFE-4] HealthyWA, [SAFE-5] FSANZ về gạo/tinh bột chín và bào tử/độc tố; [SAFE-6] CFS Hong Kong chỉ index. Đây là **ngoại suy an toàn thận trọng cho xôi**, không thay kiểm chứng mẻ cụ thể. Loại hướng dẫn “hấp tối → để đêm ở nhiệt độ phòng → hấp sáng” khỏi mọi phác thảo. Reviewer có thể thử hai lượt **cùng một phiên**, đo/ghi thời gian nhiệt thực trong 40 phút nghỉ; nếu overnight phải có quy trình giữ nóng hoặc làm nguội/làm lạnh thẩm định riêng. Hấp lại không tự loại độc tố từ bảo quản sai. Chưa xác nhận an toàn 40 phút cho mọi mẻ, dạng đậu, gram/suất, ảnh rights; HOLD.

### 08 `khoai-lang-hap` — BLOCKED QUANTITY / INDEX_ONLY

Primary [A08-1] Cookpad/Kim Ngân 17/03/2019, index **5 phần**, nguyên liệu “vài củ” khoai và nước, thời gian 50–60 phút; URL trực tiếp QA #29 và lượt này cache miss. Không có số củ, gram mua, ăn được hay yield. Comparator [A08-4] Cookpad/Nguyễn Thị Lan Anh 13/03/2019 (DIRECT_OPEN đợt trước) mẻ hấp **1 kg**, 20–25 phút, **không số suất/yield**; [A08-2] mẹo hấp DMX và [A08-3] VnExpress 15–20 phút là cách kỹ thuật khác. Tìm bổ sung chưa có nguồn **cùng biến thể đủ cả lượng mua và suất**, không dùng khoai nướng/sấy/luộc/bánh để điền.

Kế hoạch thử bếp CHƯA thực hiện: ghi giống/cỡ, cân củ nguyên vỏ khi mua, cân phần bỏ đi và phần ăn sau hấp, chia suất bằng cân, ghi giờ/người/nồi/tiến trình; QA độc lập duyệt số đo và phương án. `sweet-potato-raw` đầu vào ≠ steamed output; nước xửng không phải khối lượng ăn. Không suy 1kg/5 suất, edibleYield=1 hoặc giờ nấu đồng nhất; blocked.

### 09 `trung-chien-ca-chua` — INDEX_ONLY

Primary [A09-1] DMX chỉ cách 1/3, direct timeout QA #29/lượt mới; index ghi Nguyễn Ngọc Phương Trinh 14/05/2024, **3 người**, cà 200 g (100 g cà lớn/100 g cà bi), hành tây một củ, **4 trứng gà HOẶC vịt**, hành tím 10 g, hành/ngò 20 g, nước 50 ml, dầu 10 ml, dầu điều 10 ml, **10 g nhóm nước mắm/đường/hạt nêm/tiêu/tương ớt không chia**. Bước có lựa chọn thay dầu điều bằng dầu ăn, không cộng nhánh lựa chọn; gram cà sau bỏ hạt và hành tây piece→g unknown.

Nguồn chiên sơ trứng mặt còn ướt rồi sốt khoảng 3 phút, không có kiểm chứng món đạt **71°C** hoặc trứng chín hoàn toàn [SAFE-1]. Trứng gà và vịt cần ID khác nhau; nhóm gia vị chưa có số mỗi chất; nguy cơ trứng/cá từ nước mắm, các SKU khác chưa rõ. Bài ghi ảnh/công thức tham khảo ba YouTube **Bếp Của Vợ, Covic Travel, Món Ăn Ngon**; asset→creator/rightsholder/permission chưa được xác nhận, không reuse ảnh/nguyên văn. QA HOLD.

### 10 `dau-phu-sot-ca`

Primary [A10-1] DMX/Lê Nguyễn Ngọc Lam 30/10/2023, DIRECT_OPEN nghiên cứu trước, chỉ biến thể 1, **2–3 người**: đậu **chiên sẵn** 3 miếng, cà chua 2 quả, dầu 2 tbsp, hạt nêm chay 2 tsp, muối 1 tsp, MSG **2 tsp bảng nhưng 0,5 tsp bước**. Không chọn hộ mâu thuẫn; g/miếng/g/quả unknown. `tofu-fried` mua sẵn khác `tofu-plain` và không trừ tồn/giả conversion giữa hai dạng, cà tươi khác sốt output. Đậu nành là hazard; dầu/hạt nêm và nhà sản xuất đậu chiên cần nhãn SKU, quyền ảnh chưa có.

## Source register — URL, biến thể và mức truy xuất

Các trạng thái DIRECT_OPEN-OLD chỉ là ghi nhận nghiên cứu trước, không nhận mở lại trong lượt này. Chính primary A04 đã mở trực tiếp lượt mới; A05/A09 timeout, A08 cache miss. Tất cả 10 primary: quyền reuse ảnh/nguyên văn **unknown**, `image=null`, không trích nguyên văn dài hoặc mượn hình.

| ID | URL | Vai trò/evidence |
|---|---|---|
| A01-1 | https://www.dienmayxanh.com/vao-bep/cach-luoc-trung-ga-ngon-dung-thoi-gian-va-nhiet-do-de-boc-vo-23630 | Primary trứng, DIRECT_OPEN-OLD |
| A02-1 | https://www.dienmayxanh.com/vao-bep/cach-lam-banh-mi-trung-op-la-ngon-an-sang-kieu-moi-day-du-23491 | Primary bánh trứng, DIRECT_OPEN-OLD |
| A03-1 | https://fptshop.com.vn/tin-tuc/dien-may/chao-thit-bam-175432 | Primary không trứng/có rượu, DIRECT_OPEN-OLD/index mới |
| A03-2 | https://tiki.vn/blog/cach-nau-chao-thit-bam/ | Comparator cà rốt, DIRECT_OPEN-OLD |
| A03-3 | https://www.dienmayxanh.com/vao-bep/cach-nau-chao-thit-bam-trung-ga-don-gian-thom-ngon-ho-tro-12649 | Comparator có trứng, DIRECT_OPEN-OLD |
| A03-4 | https://www.bluestone.com.vn/blogs/vao-bep/chao-suon-heo-thit-bam | Comparator không rượu, DIRECT_OPEN-OLD/index lượt mới |
| A04-1 | https://www.dienmayxanh.com/vao-bep/cach-nau-chao-ga-bang-noi-com-dien-00489 | Primary cháo ức gà, DIRECT_OPEN lượt mới |
| A04-2 | https://www.dienmayxanh.com/vao-bep/cach-nau-chao-ga-nguyen-con-ngot-mem-thit-khong-bi-bo-chao-23568 | Comparator gà nguyên con, không mở lại |
| A04-3 | https://www.cet.edu.vn/cach-nau-chao-ga | Comparator hai cách, DIRECT_OPEN-OLD/index mới |
| A04-4 | https://dienmaycholon.com/mon-ngon/cach-nau-chao-ga-bang-noi-com-dien | Comparator giống phương pháp, DIRECT_OPEN lượt mới, không chứng minh độc lập |
| A05-1 | https://www.dienmayxanh.com/vao-bep/2-cach-lam-mi-xao-rau-cai-thanh-dam-ngon-ngot-don-gian-doi-vi-08327 | Primary cách 1, INDEX_ONLY/timeout, tiêu đề hiện 3 cách |
| A05-2 | https://fptshop.com.vn/tin-tuc/dien-may/mi-xao-rau-cai-177805/ | Comparator thêm trứng, INDEX_ONLY/cache miss |
| A06-1 | https://www.dienmayxanh.com/vao-bep/com-chien-trung-cuc-ngon-cho-mua-mua-00365 | Primary cơm rang, DIRECT_OPEN-OLD |
| A07-1 | https://www.dienmayxanh.com/vao-bep/cach-do-xoi-hoa-cau-xoi-do-xanh-deo-ngon-chi-3-nguyen-lieu-22704 | Primary xôi 500/150, DIRECT_OPEN-OLD |
| A07-2 | https://dienmaycholon.com/mon-ngon/cach-nau-xoi-dau-xanh-bang-cho | Comparator 500/200, DIRECT_OPEN-OLD |
| A08-1 | https://cookpad.com/vn/cong-thuc/7594007 | Primary 5 phần “vài củ”, INDEX_ONLY/cache miss |
| A08-2 | https://www.dienmayxanh.com/vao-bep/bo-tui-cac-meo-hap-khoai-lang-ngon-ngot-va-van-giu-duoc-chat-11124 | Kỹ thuật không suất, DIRECT_OPEN-OLD |
| A08-3 | https://vnexpress.net/doi-song-cooking-ba-dieu-can-nho-khi-hap-khoai-lang-4681259.html | Comparator kỹ thuật khác, index lượt này |
| A08-4 | https://cookpad.com/vn/cong-thuc/7580173 | Comparator 1kg không số suất, DIRECT_OPEN-OLD |
| A09-1 | https://www.dienmayxanh.com/vao-bep/3-cach-lam-trung-chien-ca-chua-kim-chi-va-rau-cu-cuc-ngon-don-04218 | Primary trứng cà chua cách 1, INDEX_ONLY/timeout |
| A10-1 | https://www.dienmayxanh.com/vao-bep/cach-lam-dau-hu-sot-ca-chua-chay-don-gian-de-lam-cho-bua-com-10227 | Primary đậu đã chiên, DIRECT_OPEN-OLD |

## Nguồn an toàn độc lập / contract v1 / AGY

- **[SAFE-1] FoodSafety.gov**, https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures, DIRECT_OPEN nghiên cứu trước: gia cầm 74°C/165°F, thịt xay heo 71°C/160°F, món trứng hỗn hợp 71°C/160°F; trứng nguyên quả chín lòng trắng/đỏ. Là guidance Hoa Kỳ, không xác nhận bài công thức đã đạt và không tự thay luật Việt Nam.
- **[SAFE-2] USDA FSIS**, https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/leftovers-and-food-safety: nghiên cứu trước, direct lỗi 403; chỉ hỗ trợ guidance bảo quản, không gọi direct lượt này.
- **[SAFE-3] USDA**, https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/poultry/chicken-farm-table: hướng dẫn hạn chế nhiễm chéo khi chế biến gà sống, nghiên cứu cũ, không sao chép lời khuyên rửa gà/thịt từ blog.
- **[SAFE-4] HealthyWA**, https://www.healthywa.health.wa.gov.au/Articles/S_T/Safe-cooling-of-cooked-rice, DIRECT_OPEN lượt mới: cơm chín có thể gây nguy cơ *B. cereus*, làm lạnh nhanh/hộp nông/giữ lạnh dưới 5°C hoặc giữ nóng trên 60°C, hâm lại không cứu bảo quản sai.
- **[SAFE-5] FSANZ**, https://www.foodstandards.gov.au/consumer/prevention-of-foodborne-illness/bacteria-foodborne-illness/bacillus-cereus, DIRECT_OPEN lượt mới (HTML giản lược): nguy cơ tinh bột chín, bào tử/độc tố và bảo quản kịp thời; không thẩm định xôi cụ thể.
- **[SAFE-6] Centre for Food Safety Hong Kong**, https://www.cfs.gov.hk/english/trade_zone/safe_kitchen/Foods_that_need_extra_care.html, INDEX_ONLY lượt mới vì open timeout; chỉ hỗ trợ, không nâng thành direct.

**T02 schema đã merge:** `Ingredient.form` dạng mua chính xác; `skuId` tùy chọn chỉ khi danh tính thực xác minh; allergen `known` cần evidence, clearance theo từng tag đúng ingredientId/form/SKU + source/reviewer/date; không dùng hazard trứng/wheat/soy/fish/sesame/mollusc để kết luận absence dị nguyên khác. `edibleYield:{kind:'unknown'}` nếu thiếu cân/from-to stage, không suy known; `Recipe.baseServings` bắt buộc nên #03/#08 vẫn chỉ Markdown. `purchaseGroupId` không xác nhận thay thế, gói không tự làm tròn (T08 khác). Nguồn URL là pointer chứ không tự cấp phép ảnh/text.

**AGY #30 mới có bảy input provisional:** `egg-chicken-raw`, `rice-regular-dry`, `rice-glutinous-dry`, `mung-bean-whole-dry`, `tomato-fresh-raw`, `ginger-fresh`, `lemongrass-fresh`; 30 URL pointers, 0 recipes, không coi là catalog đủ phủ. Đề xuất AGY giữ chanh lime/lemon chưa chốt (#01), bread/sốt đúng SKU và cà rốt unknown (#02), thịt bằm đúng cut/hành xung đột/rượu (#03), `chicken-breast-raw` đúng da-xương và gạo tẻ **chưa chốt** (#04), cải bẹ xanh ≠ cải ngọt và mì/dầu từng SKU (#05), `rice-cooked` khác gạo khô và lịch sử tồn (#06), đậu nguyên/cà không tự chuyển yield (#07), `sweet-potato-raw` khác steamed và yield unknown (#08), `egg-duck-raw` riêng gà và nhóm 10g gia vị chưa chia (#09), `tofu-fried` mua sẵn khác `tofu-plain` (#10). Không mua trùng derived output. 10/10 ảnh/nguyên văn nguồn chưa có giấy phép; #09 dẫn ba chủ thể YouTube, chưa xác nhận từng asset/rightsholder. Không copy image, video, full source text hoặc gắn allergen-free.

## Kiểm tra và bàn giao

- Đã xem main/QA #29/AGY #30 và task comment Research A; giới hạn đúng file batch A, phân tách source/comparator và status.
- Đã thử lại ba primary #05/#08/#09: hai timeout/một cache miss, INDEX_ONLY không được nâng cấp. #04 direct mở lại, comparator A04-4 mở nhưng không có chứng cứ độc lập/an toàn.
- Đã bổ sung nguồn an toàn cơ quan cho #06/#07 và bỏ phương án xôi hấp hai buổi để qua đêm ở nhiệt độ phòng khỏi hướng dẫn đề xuất. Đây không phải thử bếp hay phê duyệt phương án nghỉ 40 phút.
- GitHub diff/PR CI phải đối chiếu **exact HEAD mới nhất**; các run của SHA cũ không được viện dẫn thay cho HEAD. Không chạy app tests tại local, content validator riêng hay nấu thử trong phiên Research A.
- Cần QA độc lập duyệt nguồn/safety/rights/SKU và thử bếp, cân mẻ để giải 3 blockers; maintainer review và merge mới là task done. **Không tự merge, không verified/publish.**

**Handoff:** T04 Research A | `review` tài liệu | `research/batch-a` / PR #7 | file duy nhất `docs/research/batch-A.md` | URL provenance + mini QA + GitHub diff/CI theo PR head | blocked A03 suất/chính sách rượu; A04 lượng và gà chín có đo; A08 g mua/suất/yield; all rights/SKU | QA rà delta, AGY sửa file riêng, maintainer review.

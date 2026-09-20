# Solar Master Chef — hồ sơ nghiên cứu Batch A (#01–10)

**Cập nhật:** 2026-09-21. **Owner:** Research A. **PR:** [#7](https://github.com/MMSsy596/Solar_Master_Chef/pull/7), Issue #4. Đối chiếu `main` `19fe4c85cc61a5f36bc95770b6e78f2ee251b0f5`, T02 v1 đã merge PR #19, QA [PR #29](https://github.com/MMSsy596/Solar_Master_Chef/pull/29) HEAD `5061a9d0c3c58db2a5c3c4429ecaec307e764480`, AGY [PR #30](https://github.com/MMSsy596/Solar_Master_Chef/pull/30) HEAD `888f6eb45a9f109b6f1066b2c50cfac16aac14e8`. AGY data đang draft, không phải phê duyệt công thức. **Nghiên cứu 10/10; blocked=3 (#03/#04/#08), needs_review=7; QA HOLD 10/10, verified=0, published=0.** Chỉ là hồ sơ Markdown; không tạo Recipe JSON, không thay schema hay dữ liệu của owner khác.

**Chứng cứ:** `DIRECT_OPEN` chỉ ghi khi thực sự mở được đúng URL trong lượt nêu rõ; `INDEX_ONLY` là nội dung tra cứu có được nhưng mở URL chính lỗi, không chứng minh trang chết hay HTTP status; `COMPARATOR` khác biến thể/tác giả/phương pháp, không được ghép định lượng, số suất hoặc thời gian vào primary. Tách nguồn ngày 20/09, nghiên cứu 21/09 và hậu kiểm sau task queue. Không tự suy quả/gói/chén↔g, gram↔ml, sống→chín, mua→phần ăn, kcal, dị nguyên âm tính hoặc quyền ảnh.

## Ma trận 10 món và QA owner

| # / recipe_id | Research / QA | Điều kiện còn thiếu trước khi duyệt |
|---|---|---|
| 01 `trung-luoc` | needs_review / HOLD | 10 quả không phải 10 suất; muối 1 tbsp ở bảng/1 tsp bước; loại chanh, cỡ và mức chín. A/QA. |
| 02 `banh-mi-op-la` | needs_review / HOLD | Cà rốt có trong bước không lượng; trứng lòng đào; bánh mì/xì dầu/dầu hào thiếu SKU. A/AGY/QA. |
| 03 `chao-thit-bam` | **blocked / HOLD** | FPT thiếu số suất, dùng 15 ml rượu; BlueStone không rượu nhưng suất chung bài hai món; phải chọn một biến thể. A/Owner/QA. |
| 04 `chao-ga` | **blocked safety / HOLD** | Thiếu ml nước/dầu, g bột ngô; 2 phút sau thêm gà không chứng minh nhiệt tâm 74°C. A/QA. |
| 05 `mi-xao-rau` | needs_review / HOLD | INDEX_ONLY; 2 tbsp dầu **hoặc** 2 gói dầu mì, không có ml gói; SKU mì, cải bẹ xanh. A/AGY. |
| 06 `com-rang-trung` | needs_review / HOLD | Ba chén cơm CHÍN không có g/chén hoặc lịch sử bảo quản, không cấp phát tồn không an toàn. A/QA. |
| 07 `xoi-dau-xanh` | needs_review / **HOLD** | Nếp 500 g, đậu 150 g, dạng đậu chưa chọn; bảo quản giữa hai lượt hấp chưa được duyệt. A/AGY/QA. |
| 08 `khoai-lang-hap` | **blocked quantity / HOLD** | Primary năm phần chỉ ghi “vài củ”; comparator 1 kg không có suất; thiếu cân mua/ăn/yield. A/QA. |
| 09 `trung-chien-ca-chua` | needs_review / HOLD | INDEX_ONLY; trứng gà **hoặc** vịt, nhóm gia vị 10 g chưa chia, độ chín cuối và ảnh đa chủ thể chưa rõ. A/AGY/QA. |
| 10 `dau-phu-sot-ca` | needs_review / HOLD | Đậu chiên sẵn khác đậu trắng, 3 miếng chưa rõ gram; MSG 2 tsp bảng/0,5 tsp bước. A/AGY/QA. |

## Hồ sơ nguồn chính và các đối chiếu được tách riêng

### 01 `trung-luoc`

- Primary [A01-1], Điện máy XANH/Nguyễn Cao Kiều Mi, 10/12/2025, DIRECT_OPEN đợt nghiên cứu trước: **10 trứng gà, 1 chanh, muối 1 tbsp bảng nhưng 1 tsp bước**. Chuẩn bị 5 phút/nấu 10 phút là thông tin bài, không áp cho mọi cỡ và không có `baseServings=10`.
- Phác thảo chưa thử: nồi/bếp/vợt, nấu trứng và xác nhận lòng đỏ/trắng đông đặc theo [SAFE-1]. Không dùng mẹo đũa/màu thay bằng chứng. Mua `egg-chicken-raw` và sản phẩm `egg-chicken-boiled` là output; chanh chưa xác định lime/lemon. Dị nguyên trứng được nhận diện, các dị nguyên khác không có chứng cứ clearance; quyền ảnh unknown.

### 02 `banh-mi-op-la`

- Primary [A02-1], Điện máy XANH/Nguyễn Cao Kiều Mi 17/11/2025, DIRECT_OPEN trước đây, **2 người**: 5 trứng, 2 ổ bánh mì, 1 cà chua, 1 khoai tây, 2 củ hành, 3 tép tỏi, hành/ngò, xì dầu/dầu hào/dầu và gia vị “ít”; cà rốt có trong bước nhưng không lượng trong bảng. Lòng đào 2–3 phút không là chứng nhận chín an toàn.
- Phác thảo chưa thử: xào rau, làm chín trứng tới mức reviewer duyệt rồi dùng với bánh. Candidate `egg-chicken-raw`, `tomato-fresh-raw`; bread SKU/khối lượng ổ và loại hành chưa rõ. Trứng/lúa mì là hazard theo thành phần; xì dầu/dầu hào phải xem nhãn để xác định đậu nành, lúa mì và nhuyễn thể; chưa có clearance.

### 03 `chao-thit-bam` — BLOCKED

- **Primary [A03-1] FPT Shop, từng DIRECT_OPEN, lượt mới index:** byline Hải Phạm AGY ghi lại; thời điểm bài hiện thị tương đối, ngày tuyệt đối unknown. Mẻ không trứng **không ghi số suất**: heo bằm 150 g (cut vai hoặc thăn chưa chọn), gạo tẻ 100 g, nước 500 ml có thể thêm, xì dầu nhạt 15 ml, **rượu nấu 15 ml**, dầu mè 7 ml, dầu ăn 30 ml, hành tây 1/2 củ, tiêu một nhúm, muối và rau thơm “ít”. Bước ghi 50 g hành tây; không suy 1/2 củ=50 g.
- **Comparators, không ghép:** [A03-2] Tiki: thịt 100 g, gạo một bát, cà rốt một củ, không suất chắc chắn; [A03-3] Điện máy XANH là biến thể **có trứng**, hai người. [A03-4] BlueStone: bài gồm cháo sườn và thịt bằm, header **2–4 người cho bài hai món**, chưa gán chắc suất cho phần thịt; biến thể thịt dùng heo 150 g, gạo tẻ 100 g, nếp 20 g tùy chọn, cà rốt 1/2 củ, hành tím 2 củ, dầu 1 tbsp, nước 1–1,2 lít, gia vị vừa đủ; không nêu rượu/trứng ở công thức này. BlueStone là **phương án thay toàn bộ biến thể**, không phải nguồn để điền suất/nước vào FPT.
- Owner/reviewer chọn FPT (cần chính sách rượu của Owner, suất và cân thực tế) hoặc BlueStone không rượu (cần xác nhận suất riêng, dạng gạo, cà rốt và suất cân). Thịt xay nấu theo điều kiện kiểm chứng [SAFE-1], không sao chép lời khuyên rửa thịt sống gây nhiễm chéo [SAFE-3]. Xì dầu/dầu mè/gia vị cần nhãn SKU; không tự xác nhận allergen clearance. `Recipe.baseServings` v1 bắt buộc ⇒ vẫn Markdown, **blocked**.

### 04 `chao-ga` — BLOCKED SAFETY

- **Primary [A04-1] Điện máy XANH**, Đoàn Huỳnh Bảo Duy 23/05/2023, DIRECT_OPEN cả đợt cũ và lượt mới, **2 người**: gạo 100 g (chưa rõ tẻ hay nếp), ức gà 50 g, nấm hương khô 5 g, xà lách 3 lá, gừng 3 lát, nhóm gia vị 10 g (muối/đường/hạt nêm). Bước yêu cầu **nước `unknown ml`, dầu ăn `unknown ml`, bột ngô `unknown g`**; 10 g seasoning không chia từng loại. Bài cho gà sống vào cháo Warm rồi thêm nấm và nấu khoảng hai phút; không có nhiệt kế hoặc nhiệt tâm 74°C.
- **Comparators:** [A04-2] món gà nguyên con/gỏi 4–6 người khác hẳn; [A04-3] CET hai cách gạo/gà/nấm 200/200/10 g và 100/50/5 g, vẫn thiếu ml nước và kiểm tâm; [A04-4] Điện Máy Chợ Lớn mở được lượt này có 100 g gạo/50 g ức/5 g nấm, 2 người, đưa gia vị 1 tsp muối/1 tsp hạt nêm/0,5 tsp đường và tỷ lệ nước tổng quát 1:6–8 nhưng phương pháp rất giống primary, chưa chứng minh độc lập và vẫn có gợi rửa gà/nấu 2 phút. **Không mang tỷ lệ hay seasoning của comparator sang primary.**
- Đề xuất QA thí nghiệm có điều kiện, **không coi giải blocker**: định danh đúng `chicken-breast-raw` (da/xương/form cần xác minh), dụng cụ tách sống/chín, không rửa thịt gà sống, đo tâm chỗ dày nhất đạt **74°C** theo [SAFE-1] bằng nhiệt kế (không dùng Warm/hai phút/màu thịt làm cam kết). Reviewer xác nhận gạo tẻ/nếp, nước/dầu/bột ngô, thành phần nhóm 10 g, thời điểm đo, người/thiết bị/ngày và số đo thực tế. Chưa thử bếp; không xuất bản.

### 05 `mi-xao-rau` — INDEX_ONLY

- Primary [A05-1] DMX cách 1, tên bài index **“3 cách”** dù slug `2-cach`, open timeout cả QA #29 và lượt hiện tại. Theo index: **2 người**, 2 gói mì (không g/gói hay SKU), cải **bẹ xanh** 400 g, hành tím 4 củ, dầu hào 1 tbsp, dầu ăn **2 tbsp HOẶC 2 gói dầu trong mì**, muối/hạt nêm/tiêu “ít”; bước 1 tsp hạt nêm và 0,5 tsp tiêu. Đây là lựa chọn thay thế, không chứng minh 2 gói dầu tương đương 2 tbsp, không cộng cả hai. Trứng ốp la là garnish tùy chọn theo primary, không tự mua.
- [A05-2] FPT Shop chỉ index, direct cache miss: có mì/cải/hành/dầu tương tự nhưng **đưa trứng ốp vào bảng thành phần**, nên không cùng biến thể hoàn toàn. Một số trang gần như lặp lời nguồn chính chưa chứng minh độc lập/permission. Không nâng primary lên direct. Candidate `mustard-greens-fresh` **khác** `choy-sum-fresh`; AGY phải xem bao bì mì/dầu/seasoning và nhãn dầu hào; dấu hiệu lúa mì/nhuyễn thể không phải clearance. Chưa có công thức JSON biểu diễn nhánh dầu được duyệt.

### 06 `com-rang-trung`

- Primary [A06-1] DMX/Đoàn Huỳnh Bảo Duy 03/05/2021, DIRECT_OPEN nghiên cứu cũ; **3 người**, cơm CHÍN nguội 3 chén, trứng gà 2 quả, hành lá một nhánh, hành tím một củ, nước mắm 1 tbsp, dầu 2 tbsp, hạt nêm/tiêu “ít”; chuẩn bị 10 phút/chế biến 15 phút. `rice-cooked` không phải gạo khô, g/chén và raw→cooked unknown.
- Nguồn an toàn mới [SAFE-4] HealthyWA và [SAFE-5] FSANZ về *Bacillus cereus*: cơm/tinh bột chín không rõ cách làm nguội và giữ lạnh có thể không an toàn; mùi/màu hoặc rang lại không chứng minh loại bỏ độc tố. Chỉ dùng lô có lịch sử an toàn xác minh được, không cấp phát lô `unknown`/`unsafe` như `safe`. Phác thảo phi hành/rang cơm/trứng chín là **chưa thử bếp**. Trứng, cá từ nước mắm là hazard dương tính; nhãn seasoning chưa kiểm, ảnh rights unknown.

### 07 `xoi-dau-xanh` — QA HOLD

- Primary [A07-1] DMX/Bùi Kim Tuyền 08/04/2025, DIRECT_OPEN nghiên cứu cũ, **3–4 người**: nếp 500 g, đậu 150 g, muối một tsp. Nguồn chấp nhận đậu nguyên đãi vỏ **hoặc** đã cà vỏ, phải chốt mua một form. Ngâm khoảng 6 giờ, hấp 30 phút, để nguội 40 phút, hấp lại 20 phút. Nguồn còn gợi ý hấp lượt đầu buổi tối và tiếp tục sáng; **không nêu làm lạnh an toàn qua đêm**.
- Comparator [A07-2] Điện máy Chợ Lớn: 500 g nếp/200 g đậu đã cà, 0,5 tsp muối, dầu hoặc mỡ gà 2 tbsp, phương pháp/suất khác; không ghép với 150 g primary. [SAFE-4] HealthyWA và [SAFE-5] FSANZ về cơm chín/tinh bột và bào tử/độc tố (tham chiếu thận trọng cho xôi, không phải thử nghiệm món); [SAFE-6] Hong Kong CFS chỉ đọc được index, KHÔNG coi direct. **Loại hướng dẫn hấp tối → để đêm ở nhiệt độ phòng → hấp sáng** khỏi phác thảo; đề nghị thử bếp hai lượt cùng phiên, giám sát nghỉ 40 phút và thực tế thời gian/nhiệt, hoặc thẩm định quy trình làm nguội nhanh + lạnh/giữ nóng có đo riêng nếu muốn overnight. Hấp lại không tự khử độc tố đã hình thành. Chưa xác nhận nghỉ 40 phút an toàn mọi mẻ, suất tính gram, form đậu hoặc rights; QA HOLD.

### 08 `khoai-lang-hap` — BLOCKED QUANTITY / INDEX_ONLY

- Primary [A08-1] Cookpad/Kim Ngân 17/03/2019, index ghi **5 phần ăn**, “vài củ” khoai + nước, 50–60 phút, URL gốc cache miss cả QA #29/lượt mới. Không biết số củ, g mua, gram ăn được, cỡ giống hoặc yield.
- Comparator [A08-4] Cookpad/Nguyễn Thị Lan Anh 13/03/2019, mẻ khoai hấp **1 kg** nhưng không số suất/yield, 20–25 phút phương pháp khác; [A08-2] mẹo hấp DMX, [A08-3] VnExpress kỹ thuật 15–20 phút đều không chứng minh gram/5 suất primary. Tìm bổ sung không có nguồn **cùng biến thể đủ đồng thời gram và suất**; không mượn món khoai sấy, luộc, bánh hoặc phô mai.
- Đề xuất thử bếp chưa thực hiện: chốt giống/cỡ, cân nguyên củ khi mua và phần bị bỏ, cân phần ăn sau hấp, chia số suất đo thật, ghi người thực hiện/giờ/nồi/nhiệt/các giai đoạn. `sweet-potato-raw` khác output hấp; nước xửng không phải khối lượng ăn. Không tự điền 1kg/5 người, yield=1, kcal hoặc giờ nấu cho mọi cỡ. **Blocked đến khi cân/test được QA duyệt hoặc có nguồn cùng biến thể đầy đủ.**

### 09 `trung-chien-ca-chua` — INDEX_ONLY

- Primary [A09-1] DMX cách 1/3, open timeout QA #29/lượt mới; index ghi biên tập Nguyễn Ngọc Phương Trinh 14/05/2024, **3 người**: cà 200 g (100 g lớn/100 g bi), hành tây một củ, **4 trứng gà HOẶC vịt**, hành tím 10 g, hành/ngò 20 g, nước 50 ml, dầu ăn 10 ml, dầu điều 10 ml, **10 g nhóm nước mắm/đường/hạt nêm/tiêu/tương ớt không phân bổ**. Dầu điều thay bằng dầu ăn ở nhánh tùy chọn, không cộng các lựa chọn; g cà sau bỏ hạt và g/hành tây unknown.
- Trứng chiên sơ mặt vẫn ướt rồi sốt khoảng ba phút; không có chứng cứ đạt 71°C cho món trứng hoặc đông đặc hoàn toàn theo [SAFE-1]. Bài ghi tham khảo công thức/ảnh từ **Bếp Của Vợ, Covic Travel, Món Ăn Ngon** trên YouTube, không xác định asset→tác giả→rightsholder/license; không reuse ảnh/nguyên văn. AGY cần tách ID trứng gà/vịt, nhóm gia vị chờ chia thực tế, các nhãn mắm/hạt nêm/tương ớt; hazard trứng/cá là tín hiệu, clearance unknown. Giữ QA HOLD.

### 10 `dau-phu-sot-ca`

- Primary [A10-1] DMX/Lê Nguyễn Ngọc Lam 30/10/2023, DIRECT_OPEN lịch sử, **chỉ biến thể 1**, 2–3 người: đậu hũ **chiên sẵn** 3 miếng, cà chua 2 quả, dầu 2 tbsp, hạt nêm chay 2 tsp, muối 1 tsp, MSG **2 tsp ở bảng nhưng 0,5 tsp ở bước**. Không chọn hộ số cuối, g/miếng/cà unknown. `tofu-fried` đầu vào khác `tofu-plain`, không tự giả g/miếng hoặc trừ tồn đậu trắng; tomato-fresh khác sốt output. Hazard đậu nành có căn cứ thành phần, nhãn hạt nêm/dầu/đậu chiên theo SKU chưa biết; ảnh chưa có phép.

## Source register / quyền và cấp độ truy xuất

`DIRECT_OPEN-OLD` chỉ là bằng chứng lượt nghiên cứu đã ghi trước; lượt task queue mới chỉ primary A04 mở được, A05/A09 timeout, A08 cache miss. Không coi link public là phép ảnh/nguyên văn; không sao chép nguyên văn, ảnh/video. Mỗi URL comparator tách biệt.

| ID | URL | Vai trò / bằng chứng |
|---|---|---|
| A01-1 | https://www.dienmayxanh.com/vao-bep/cach-luoc-trung-ga-ngon-dung-thoi-gian-va-nhiet-do-de-boc-vo-23630 | Primary, DIRECT_OPEN-OLD; Nguyễn Cao Kiều Mi 10/12/2025 |
| A02-1 | https://www.dienmayxanh.com/vao-bep/cach-lam-banh-mi-trung-op-la-ngon-an-sang-kieu-moi-day-du-23491 | Primary, DIRECT_OPEN-OLD; Nguyễn Cao Kiều Mi 17/11/2025 |
| A03-1 | https://fptshop.com.vn/tin-tuc/dien-may/chao-thit-bam-175432 | Primary FPT, DIRECT_OPEN-OLD/index lượt này; Hải Phạm, ngày tuyệt đối unknown |
| A03-2 | https://tiki.vn/blog/cach-nau-chao-thit-bam/ | Comparator cà rốt, DIRECT_OPEN-OLD |
| A03-3 | https://www.dienmayxanh.com/vao-bep/cach-nau-chao-thit-bam-trung-ga-don-gian-thom-ngon-ho-tro-12649 | Comparator có trứng, DIRECT_OPEN-OLD |
| A03-4 | https://www.bluestone.com.vn/blogs/vao-bep/chao-suon-heo-thit-bam | Comparator không rượu, DIRECT_OPEN-OLD/index lượt này |
| A04-1 | https://www.dienmayxanh.com/vao-bep/cach-nau-chao-ga-bang-noi-com-dien-00489 | Primary, DIRECT_OPEN lượt này; Đoàn Huỳnh Bảo Duy 23/05/2023 |
| A04-2 | https://www.dienmayxanh.com/vao-bep/cach-nau-chao-ga-nguyen-con-ngot-mem-thit-khong-bi-bo-chao-23568 | Comparator gà nguyên con, chưa mở lại |
| A04-3 | https://www.cet.edu.vn/cach-nau-chao-ga | Comparator hai cách, DIRECT_OPEN-OLD/index mới |
| A04-4 | https://dienmaycholon.com/mon-ngon/cach-nau-chao-ga-bang-noi-com-dien | Comparator ức gà tương tự, DIRECT_OPEN mới, độc lập chưa chứng minh |
| A05-1 | https://www.dienmayxanh.com/vao-bep/2-cach-lam-mi-xao-rau-cai-thanh-dam-ngon-ngot-don-gian-doi-vi-08327 | Primary cách 1, INDEX_ONLY timeout, tiêu đề hiện 3 cách |
| A05-2 | https://fptshop.com.vn/tin-tuc/dien-may/mi-xao-rau-cai-177805/ | Comparator có trứng, INDEX_ONLY/cache miss |
| A06-1 | https://www.dienmayxanh.com/vao-bep/com-chien-trung-cuc-ngon-cho-mua-mua-00365 | Primary, DIRECT_OPEN-OLD |
| A07-1 | https://www.dienmayxanh.com/vao-bep/cach-do-xoi-hoa-cau-xoi-do-xanh-deo-ngon-chi-3-nguyen-lieu-22704 | Primary 500g/150g, DIRECT_OPEN-OLD |
| A07-2 | https://dienmaycholon.com/mon-ngon/cach-nau-xoi-dau-xanh-bang-cho | Comparator 500g/200g, DIRECT_OPEN-OLD |
| A08-1 | https://cookpad.com/vn/cong-thuc/7594007 | Primary 5 phần “vài củ”, INDEX_ONLY/cache miss |
| A08-2 | https://www.dienmayxanh.com/vao-bep/bo-tui-cac-meo-hap-khoai-lang-ngon-ngot-va-van-giu-duoc-chat-11124 | Kỹ thuật hấp không suất, DIRECT_OPEN-OLD |
| A08-3 | https://vnexpress.net/doi-song-cooking-ba-dieu-can-nho-khi-hap-khoai-lang-4681259.html | Kỹ thuật khác, index mới, không chốt lượng |
| A08-4 | https://cookpad.com/vn/cong-thuc/7580173 | Comparator 1kg không suất, DIRECT_OPEN-OLD |
| A09-1 | https://www.dienmayxanh.com/vao-bep/3-cach-lam-trung-chien-ca-chua-kim-chi-va-rau-cu-cuc-ngon-don-04218 | Primary cách 1, INDEX_ONLY timeout, có ba YouTube credits |
| A10-1 | https://www.dienmayxanh.com/vao-bep/cach-lam-dau-hu-sot-ca-chua-chay-don-gian-de-lam-cho-bua-com-10227 | Primary đậu chiên sẵn, DIRECT_OPEN-OLD |

## Nguồn an toàn độc lập, giới hạn và đối chiếu T02/AGY

- **[SAFE-1] FoodSafety.gov:** https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures — DIRECT_OPEN nghiên cứu trước; gia cầm 74°C/165°F, thịt xay heo 71°C/160°F, món trứng hỗn hợp 71°C/160°F, trứng nguyên quả chín lòng trắng/đỏ. Chỉ tham khảo Hoa Kỳ, không chứng nhận phương pháp blog đã an toàn hay thay luật Việt Nam.
- **[SAFE-2] USDA FSIS:** https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/leftovers-and-food-safety — mở trực tiếp trước đó lỗi 403; giữ làm tham khảo bảo quản, không gọi trực tiếp mới.
- **[SAFE-3] USDA:** https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/poultry/chicken-farm-table — tham khảo an toàn gà/ngăn nhiễm chéo; không chuyển lời khuyên rửa gà/thịt sống trong blog sang recipe.
- **[SAFE-4] HealthyWA:** https://www.healthywa.health.wa.gov.au/Articles/S_T/Safe-cooling-of-cooked-rice — DIRECT_OPEN lượt mới; rủi ro *B. cereus*, cơm nấu lại không tự vô hiệu độc tố; làm lạnh nhanh, giữ lạnh dưới 5°C hoặc giữ nóng trên 60°C và kiểm soát thời gian.
- **[SAFE-5] Food Standards Australia New Zealand:** https://www.foodstandards.gov.au/consumer/prevention-of-foodborne-illness/bacteria-foodborne-illness/bacillus-cereus — DIRECT_OPEN lượt mới (HTML giản lược), tinh bột chín, bào tử/độc tố và bảo quản kịp thời; không xác nhận riêng xôi.
- **[SAFE-6] Centre for Food Safety Hong Kong:** https://www.cfs.gov.hk/english/trade_zone/safe_kitchen/Foods_that_need_extra_care.html — INDEX_ONLY lượt mới, direct timeout; chỉ tham khảo bổ trợ, không coi kiểm trực tiếp.

- **Contract v1** (`src/domain/types.ts` main): `Ingredient.form` đúng dạng mua, `skuId` tùy chọn chỉ khi có chứng cứ, `allergenStatus:'known'` cần bằng chứng; clearance chỉ đúng từng dị nguyên và exact ingredient ID/form/SKU/source/reviewer/date. `edibleYield:{kind:'unknown'}` khi không có nguồn đo giai đoạn mua/ăn, không tự tạo known; Recipe đòi `baseServings` nên #03/#08 vẫn Markdown, không tạo JSON. URL là provenance, không tự xác nhận rights. Không dùng `purchaseGroupId` để tự thay thế dạng khác hay làm tròn gói (T08 riêng).
- **AGY #30** mới có bảy input candidates `egg-chicken-raw`, `rice-regular-dry`, `rice-glutinous-dry`, `mung-bean-whole-dry`, `tomato-fresh-raw`, `ginger-fresh`, `lemongrass-fresh`, 30 URL pointers, 0 recipes. Không tự coi candidate là catalog đủ phủ.
- **AGY cần đối chiếu chính xác:** #01 lime/lemon chưa rõ; #02 bánh mì/cà rốt/sốt theo SKU; #03 thịt bằm cut, hành tây xung đột, rượu tùy quyết định Owner; #04 `chicken-breast-raw` còn da/xương unknown, chưa gán `rice-regular-dry` khi nguồn nói “gạo”, nấm khô/bột ngô/dầu chưa có lượng; #05 cải bẹ xanh ≠ cải ngọt, mì SKU và hai nhánh dầu; #06 `rice-cooked` khác gạo khô, kiểm lịch sử lô; #07 đậu whole/split mua tùy biến thể, không tự đo yield; #08 `sweet-potato-raw` khác hấp, yield unknown; #09 gà/vịt tách `egg-chicken-raw`/`egg-duck-raw`, cà lớn/bi, seasoning; #10 `tofu-fried` mua sẵn khác `tofu-plain`, g/miếng unknown. Output trứng luộc/xôi/khoai hấp/sốt không tự cho vào giỏ hai lần. Các dấu hiệu dị nguyên trứng/soy/wheat/fish/mollusc/sesame theo thành phần **không** chứng minh SKU sạch các dị nguyên còn lại.
- **Rights:** 10/10 primary ảnh/nguyên văn chưa có chứng từ cấp phép, ảnh vẫn null; #09 có ba kênh YouTube nhưng không xác định asset/creator/rightsholder; không sao chép ảnh, video, nguyên văn. Không có cook-test, đo yield, nhãn SKU, phép dùng ảnh hoặc xác nhận công thức an toàn trong phiên này.

## Checklist và handoff

- [x] Đọc main/QA #29/AGY #30 và task comment #5751538146, chỉ thay file Research A.
- [x] Cung cấp 10 hàng QA, mỗi món một primary và comparator tách riêng, 3 blocker có yêu cầu bằng chứng chính xác.
- [x] Retry primary #05/#08/#09 đúng URL; timeout/cache miss, vẫn INDEX_ONLY. Đọc thêm comparator đúng vai trò; không mượn lượng.
- [x] Bổ sung nguồn cơ quan thực phẩm cho #06/#07 và loại phương án overnight ở nhiệt độ phòng khỏi phác thảo, không tuyên bố phương án thay thế đã được duyệt.
- [x] Kiểm tra GitHub diff một file; đối chiếu CI trên commit có nội dung `357b35370a52850085b5cf2afeb4cc193b415317` [run 35527741311](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35527741311) thành công (npm ci/audit/typecheck/lint/unit tests/build). **Nếu HEAD thay đổi, phải xác minh CI chính HEAD mới ở PR, không lấy run trước thay thế.** Không chạy test app tại local và không thử bếp.
- [ ] QA độc lập xét nguồn/rights/safety/SKU, thử bếp/cân và reviewer acceptance; chưa có. Research không tự merge/publish.

**Bàn giao:** T04 Research A | `review` tài liệu | `research/batch-a` / PR #7, full HEAD và CI lấy ở PR khi xét | file duy nhất `docs/research/batch-A.md` | source register + QA matrix + diff + official CI kể trên (chỉ đúng SHA đã nêu) | blocked #03 servings/wine policy, #04 quantities + poultry core temp, #08 grams/servings/yield; 10 rights/SKU unresolved | QA re-audit, AGY chỉnh PR riêng, maintainer review; không merge khi chưa đủ gate.

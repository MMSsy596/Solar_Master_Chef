# Solar Master Chef — hồ sơ nghiên cứu Batch A (#01–10)

**Cập nhật:** 2026-09-21. **Owner:** Research A. **PR:** https://github.com/MMSsy596/Solar_Master_Chef/pull/7. **Trạng thái:** `researched=10/10`, `blocked=3` (#03/#04/#08), `needs_review=7`, `verified=0`, `published=0`; **QA HOLD toàn bộ 10 món**, kể cả #07. Đây là nghiên cứu Markdown, không phải dữ liệu JSON được duyệt. Chỉ sửa file này; không sửa schema, catalog, batch B/C hoặc task board. Đã đối chiếu `main` commit `ac4b99760ddc511005d4ca5a3adf989f83c86e46`, T02 v1 đã merge qua PR #19; phần mô tả T02 chưa freeze ở các tài liệu/commit lịch sử bên dưới chỉ phản ánh thời điểm viết cũ.

**Quy tắc chứng cứ:** `DIRECT_OPEN` chỉ khi công cụ mở được đúng URL; `INDEX_ONLY` khi kết quả tìm kiếm trả nội dung nhưng mở URL lỗi (không kết luận HTTP status hay trang đã chết); `COMPARATOR` là công thức/biến thể khác, tuyệt đối không trộn nguyên liệu, suất, thời gian hoặc khối lượng với nguồn chính. Ngày truy cập đợt đầu 20/09/2026; đợt đối chiếu bổ sung 21/09/2026. Không tự suy piece/pack/chén→g, g↔ml, raw→cooked, phần mua→phần ăn, kcal, mức dị ứng âm tính hoặc giấy phép ảnh. Nguồn công thức không thay thế kiểm chứng an toàn, nhãn SKU hay thử bếp.

## Ma trận hồ sơ và yêu cầu QA

| # | recipe_id | Tình trạng nghiên cứu | Finding/điều kiện trước khi duyệt |
|---:|---|---|---|
| 01 | `trung-luoc` | needs_review; QA HOLD | 10 quả ≠ 10 suất; muối 1 tbsp bảng/1 tsp bước; cần mức chín trứng an toàn. |
| 02 | `banh-mi-op-la` | needs_review; QA HOLD | Cà rốt có trong bước, không có lượng; lòng đào chưa được duyệt; kiểm nhãn bánh/xì dầu/dầu hào. |
| 03 | `chao-thit-bam` | **blocked; QA HOLD** | FPT thiếu số suất và dùng 15 ml rượu; BlueStone không rượu nhưng tiêu đề số suất dùng chung hai biến thể; chọn một recipe trước khi scale. |
| 04 | `chao-ga` | **blocked safety; QA HOLD** | Gà cho vào cháo chỉ nấu thêm khoảng 2 phút, không có đo tâm 74°C; thiếu nước, dầu và bột ngô trong danh sách gốc. |
| 05 | `mi-xao-rau` | needs_review; QA HOLD | Nguồn INDEX_ONLY; dầu ăn 2 tbsp **hoặc** 2 gói dầu mì (không có ml); thiếu SKU và g/gói; cải bẹ xanh ≠ cải ngọt. |
| 06 | `com-rang-trung` | needs_review; QA HOLD | Cơm nguội không rõ lịch sử bảo quản không được phân bổ từ tồn; chén→g unknown. |
| 07 | `xoi-dau-xanh` | needs_review; **QA HOLD chưa gỡ** | Chọn nguồn chính 500 g nếp/150 g đậu, không dùng tỷ lệ comparator 200 g; cần review bảo quản giữa hai lượt hấp, dạng đậu đầu vào. |
| 08 | `khoai-lang-hap` | **blocked quantity; QA HOLD** | Nguồn chính 5 phần nhưng chỉ ghi “vài củ”; nguồn đối chiếu 1 kg không ghi suất; thiếu khối lượng mua/khẩu phần/yield. |
| 09 | `trung-chien-ca-chua` | needs_review; QA HOLD | Nguồn INDEX_ONLY; trứng gà **hoặc** vịt; 10 g gia vị không phân bổ; trứng còn ướt khi chiên sơ, cần xác minh chín cuối; ảnh/bài dẫn nhiều chủ thể YouTube. |
| 10 | `dau-phu-sot-ca` | needs_review; QA HOLD | Đậu chiên sẵn khác đậu trắng; bột ngọt 2 tsp trong bảng nhưng 1/2 tsp ở bước; g/miếng unknown. |

## Hồ sơ nguồn/định lượng gốc và biên tập độc lập

### 01 `trung-luoc` — trứng luộc
- **Primary [A01-1], DIRECT_OPEN 20/09 và 21/09:** Điện máy XANH, biên tập Nguyễn Cao Kiều Mi, 10/12/2025; URL trong register. Nguồn nêu **10 quả trứng gà, 1 quả chanh, 1 muỗng canh muối trong bảng** nhưng **1 muỗng cà phê muối trong bước**; 5 phút chuẩn bị/10 phút chế biến là mô tả nguồn, **không phải** quy tắc áp dụng mọi cỡ trứng hoặc số suất.
- **Thiết bị và đề xuất bước chưa thử bếp:** nồi, bếp, vợt; đun trứng nguyên vỏ, kiểm mức chín theo hướng dẫn an toàn độc lập [SAFE-1], làm nguội và bóc vỏ khi phù hợp. Không dùng mẹo đũa/màu làm bằng chứng an toàn; lòng trắng và lòng đỏ cần đông đặc khi áp dụng hướng dẫn trứng chín kỹ.
- **Danh tính/QA:** mua `egg-chicken-raw`, đầu ra `egg-chicken-boiled` không là mặt hàng mua trùng; `lime-fresh` vs `lemon-fresh` chưa rõ; muối = review, không chọn hộ 1 trong 2 lượng. Dị nguyên dương tính: trứng; thiếu cỡ, edible grams, số suất và quyền ảnh.

### 02 `banh-mi-op-la` — bánh mì trứng ốp la
- **Primary [A02-1], DIRECT_OPEN 20/09 và 21/09:** Điện máy XANH, Nguyễn Cao Kiều Mi, 17/11/2025. **2 người:** 5 trứng, 2 ổ bánh mì, 1 cà chua, 1 khoai tây, 2 củ hành, 3 tép tỏi; hành/ngò và xì dầu/dầu hào/dầu/gia vị ghi “ít”. Cà rốt xuất hiện khi chế biến nhưng không có lượng trong danh sách.
- **Thiết bị/phác thảo:** chảo, dao, thớt, tô; sơ chế củ/rau, xào phần rau, làm trứng trên chảo và dùng với bánh mì. Nguồn có gợi ý lòng đào khoảng 2–3 phút, **không được** biến thành phương án an toàn chung hoặc khẳng định trứng chín.
- **Form/QA:** `egg-chicken-raw`, `bread-wheat-baguette` chỉ ứng viên nếu đúng loại/SKU, `tomato-fresh-raw`, khoai tây, hành chưa định loại, tỏi, cà rốt quantity unknown. Tín hiệu dị nguyên trứng/lúa mì; xì dầu và dầu hào phải xem thành phần SKU (đậu nành, lúa mì, nhuyễn thể có thể liên quan). Chưa có giấy phép ảnh và định lượng gia vị.

### 03 `chao-thit-bam` — cháo thịt bằm [BLOCKED]
- **Primary [A03-1], DIRECT_OPEN ghi nhận đợt đầu:** FPT Shop, bài cháo thịt bằm không trứng; trang ghi thời gian tương đối, AGY ghi nhận byline Hải Phạm nhưng ngày tuyệt đối chưa xác minh. **Một mẻ, số suất unknown:** 150 g thịt heo bằm, 100 g gạo tẻ, 500 ml nước (có thể thêm), 15 ml nước tương nhạt, **15 ml rượu nấu ăn**, 7 ml dầu mè, 30 ml dầu ăn, 1/2 củ hành tây, tiêu trắng 1 nhúm, muối và rau thơm “ít”. Bước đề cập 50 g hành tây; lưu mâu thuẫn với 1/2 củ, không coi đây là hệ số quy đổi.
- **Comparators, không trộn mẻ:** [A03-2] Tiki Blog 04/05/2023 biến thể cháo thịt + cà rốt: gạo 1 bát, thịt 100 g, cà rốt 1 củ, dầu 3–4 muỗng canh; suất chưa thấy. [A03-3] Điện máy XANH cháo thịt bằm **có trứng** (2 người), không được tự bỏ trứng rồi nhận công thức nguyên gốc còn hợp lệ. **[A03-4] BlueStone, DIRECT_OPEN 21/09**, bài hai cách (sườn và thịt bằm) ghi đầu bài 2–4 người chung; riêng biến thể thịt bằm dùng 150 g thịt heo, 100 g gạo tẻ, 20 g nếp tùy chọn, 1/2 củ cà rốt, 2 củ hành tím, 1 muỗng canh dầu, 1–1,2 l nước, gia vị “vừa đủ”; không thấy rượu hoặc trứng là nguyên liệu bắt buộc. 2–4 người **chưa được xác nhận baseServings riêng của cách thịt bằm**, không tự áp cho FPT. Bài BlueStone khuyên rửa thịt sống: không chuyển hướng dẫn đó vào recipe an toàn.
- **Phác thảo chưa thử:** nồi/chảo, dao/thớt riêng thịt sống, nhiệt kế; nấu gạo mềm và nấu thịt xay đủ nhiệt [SAFE-1], không suy mức chín từ 3–4 phút/màu thịt. **Cần reviewer chọn duy nhất FPT hoặc BlueStone**, ghi số suất nguồn hoặc thử bếp có cân và xác nhận riêng, xử lý chính sách công thức có rượu nếu chọn FPT. Nếu chọn BlueStone, cà rốt là đầu vào thực, không đồng nhất các thành phần nguồn FPT. Các loại nước tương/nước mắm, mè, gia vị cần nhãn SKU; không có bằng chứng clearance dị ứng.

### 04 `chao-ga` — cháo gà [BLOCKED SAFETY]
- **Primary [A04-1], DIRECT_OPEN 20/09 và 21/09:** Điện máy XANH, biên tập Đoàn Huỳnh Bảo Duy 23/05/2023, **2 người**: gạo **không xác định tẻ/nếp** 100 g; ức gà 50 g; nấm hương khô 5 g; xà lách 3 lá; gừng 3 lát; nhóm gia vị 10 g (muối/đường/hạt nêm). Chuẩn bị 1 giờ 20 phút, chế biến 30 phút. Các bước còn thêm **nước, dầu ăn, bột ngô** nhưng bảng không cho lượng. Nguồn cho gà sống đã ướp vào cháo và đun cùng nấm thêm khoảng **2 phút**, không đo tâm 74°C.
- **Comparators:** [A04-2] gà nguyên con ~2 kg + gỏi 4–6 người, không lấy yield/nước cho món ức gà. **[A04-3] CET, DIRECT_OPEN 21/09**: một cách có 200 g gạo, 200 g thịt gà và 10 g nấm; cách khác 100 g gạo, 50 g ức gà và 5 g nấm; không coi phương án 1/2 giống nhau, không đủ chứng minh phương pháp ở nguồn chính đạt nhiệt tâm, lượng nước vẫn thiếu.
- **Phác thảo điều kiện, không phải hướng dẫn đã duyệt:** nồi cơm điện và nhiệt kế thực phẩm, sơ chế dụng cụ sống/chín riêng, nấu thịt gà tới **74°C tại tâm** theo [SAFE-1] trước khi phục vụ. Không rửa gà sống để tránh bắn nhiễm chéo, không thay 74°C bằng 2 phút hoặc nhiệt độ chế độ Warm. `chicken-breast-raw` là candidate theo đúng cut (không đồng nhất gà nguyên con/xé chín); `rice-regular-dry` chưa được quyết định vì nguồn chỉ nói gạo. **Block:** lượng nước/dầu/bột ngô, công thức chọn duy nhất, bằng chứng quá trình chín và review/try-out; nhãn gia vị theo SKU.

### 05 `mi-xao-rau` — mì xào rau
- **Primary [A05-1], INDEX_ONLY lần QA 20/09 và thử lại 21/09 (open timeout):** bài Điện máy XANH hiện hiển thị **“3 cách”**, dù slug URL bắt đầu `2-cach`; chỉ dùng **cách 1**. Biên tập Lương Thị Thanh Trúc, cập nhật 28/01/2022 theo nội dung index. **2 người:** mì ăn liền 2 gói (không xác định hãng, SKU hay g/gói), cải **bẹ xanh** 400 g, 4 củ hành tím, dầu hào 1 muỗng canh, dầu ăn **2 muỗng canh**, muối/hạt nêm/tiêu “ít”; bước nêu riêng hạt nêm 1 muỗng cà phê và tiêu 1/2 muỗng cà phê. Không quy đổi thìa ra g khi nguồn không cấp căn cứ.
- **Lựa chọn bắt buộc được ghi rõ:** bước cho dùng **2 gói dầu nằm trong mì THAY CHO 2 muỗng canh dầu ăn**. Hai gói dầu không rõ ml/thành phần/SKU, **không cộng cả hai**, không coi bằng thể tích nhau. Trứng ốp la/tương ăn kèm là gợi ý tùy chọn ngoài bảng chính; không tự thêm giỏ hoặc claim món mặc nhiên không có trứng.
- **Phác thảo:** rửa/cắt rau, ngâm/làm mềm mì theo đúng cách/nhãn được chọn, phi hành, đảo cải với mì và gia vị rồi ăn ngay; không tự thay toàn bộ quy trình từ cách 2/3. AGY cần ID mì đóng gói theo SKU, `mustard-greens-fresh`/cải bẹ xanh tách `choy-sum-fresh`/cải ngọt và ghi nhận dầu gói là thành phần của SKU/nhánh chọn. Tín hiệu dị nguyên lúa mì, nhuyễn thể trong dầu hào, các phụ gia theo nhãn: **không có clearance SKU**. Trang gốc/giấy phép ảnh còn chưa kiểm chứng trực tiếp.

### 06 `com-rang-trung` — cơm rang trứng
- **Primary [A06-1], DIRECT_OPEN 20/09 và 21/09:** Điện máy XANH, Đoàn Huỳnh Bảo Duy 03/05/2021; **3 người**: 3 chén cơm nguội, 2 trứng gà, 1 nhánh hành lá, 1 củ hành tím, 1 muỗng canh nước mắm, 2 muỗng canh dầu ăn, hạt nêm/tiêu “ít”; chuẩn bị 10 phút, chế biến 15 phút.
- **Phác thảo chưa thử:** chỉ dùng cơm được làm nguội/bảo quản có thể xác nhận; phi hành, rang cơm nóng đều và làm trứng chín hoàn toàn theo [SAFE-1]. Cơm không rõ thời gian ngoài nhiệt độ phòng hoặc quá hạn: `unknown/unsafe`, không tự phân bổ từ tồn hay coi rang/hâm lại là cứu được. `rice-cooked` ≠ `rice-regular-dry`, không gán g/chén hay conversion. Dị nguyên trứng và cá (nước mắm) là tín hiệu theo thành phần, cần kiểm nhãn các gia vị.

### 07 `xoi-dau-xanh` — xôi đậu xanh [QA HOLD]
- **Primary [A07-1], DIRECT_OPEN 20/09 và 21/09:** Điện máy XANH, Bùi Kim Tuyền 08/04/2025, “xôi hoa cau chỉ 3 nguyên liệu”; **3–4 người:** 500 g nếp, 150 g đậu xanh, 1 thìa cà phê muối; nguồn cho đậu nguyên hạt đãi vỏ **hoặc** đậu cà vỏ nên phải chọn purchased form. Ngâm nếp/đậu khoảng 6 giờ, hấp đầu 30 phút, để nguội khoảng 40 phút, hấp thêm 20 phút theo riêng nguồn này. Không dùng suất hoặc thời gian từ comparator.
- **Comparator [A07-2] DIRECT_OPEN ở nghiên cứu trước:** Điện máy Chợ Lớn, mục xôi truyền thống: 4–5 người, 500 g nếp, **200 g đậu đã cà**, 1/2 thìa cà phê muối, 2 thìa canh dầu hoặc mỡ gà, nước đủ dùng; ngâm/hấp khác. Đây là recipe **khác**, không phải chứng cứ đổi 150→200 g. BlueStone lá dứa/dừa là biến thể cũ, không còn primary.
- **Thiết bị/phác thảo:** xửng hấp, nồi, vải hấp; ngâm riêng, hấp rồi đảo theo [A07-1], chú ý thời gian/điều kiện giữa hai lượt. Nếu tách hai lượt thành hai buổi cần phương án bảo quản có căn cứ; không suy 40 phút nguội ở một nồi là quy tắc an toàn cho mọi mẻ. Nếp khô ≠ xôi chín, đậu nguyên vỏ ≠ cà vỏ. Cần reviewer chọn dạng đậu và kiểm soát bảo quản; chưa xác nhận suất ăn tính g và quyền hình ảnh.

### 08 `khoai-lang-hap` — khoai lang hấp [BLOCKED QUANTITY]
- **Primary [A08-1], INDEX_ONLY 20/09 và open lại cache-miss 21/09:** Cookpad, Kim Ngân 17/03/2019, **5 phần ăn**, nguyên liệu chỉ “vài củ khoai lang” và nước, thời gian nguồn khoảng **50–60 phút**; URL trong register. Không có số củ chính xác, g mua/g ăn hay cỡ/giống khoai.
- **Technical [A08-2] Điện máy XANH** hướng dẫn mẹo hấp (không là công thức có suất); **[A08-3] VnExpress** nêu thời gian 15–20 phút theo phương pháp khác; không trộn với 50–60 phút. **Comparator mới [A08-4], DIRECT_OPEN 21/09:** Cookpad, Nguyễn Thị Lan Anh 13/03/2019, khoai lang hấp cách thủy, **1 kg khoai nguyên liệu**, dùng xửng với nước bên dưới, hấp khoảng 20–25 phút tùy nồi; **không thấy số suất hoặc phần ăn được/yield**. Không ghép “1 kg/5 suất” từ hai tác giả/biến thể và không lấy gram từ công thức khoai sấy.
- **Thiết bị/phác thảo chưa thử:** nồi/xửng, vệ sinh củ, hấp khoai đến mềm rồi nhấc an toàn. `sweet-potato-raw` là form mua; `sweet-potato-steamed` thành phẩm, nước hấp là tài nguyên nấu chứ không cộng lượng mua ăn được. **Block:** chọn đúng một nguồn nền, số suất cùng nguồn có kiểm chứng hoặc cook-test cân mẻ và phần ăn; đo đầu vào có vỏ/phần ăn sau chế biến, chỉ mới có mức mẻ 1 kg ở comparator. Không tự đặt edibleYield=1, g/người hoặc thời gian mọi kích thước.

### 09 `trung-chien-ca-chua` — trứng chiên cà chua
- **Primary [A09-1], INDEX_ONLY; direct URL timeout trong lượt 21/09:** Điện máy XANH, công thức **1/3** (cà chua, không lấy kim chi hoặc rau củ), biên tập Nguyễn Ngọc Phương Trinh 14/05/2024 theo bài trong index. **3 người:** 200 g cà chua (100 g cà chua to + 100 g bi), 1 củ hành tây, 4 quả trứng **gà hoặc vịt**, 10 g hành tím, 20 g hành/ngò, 50 ml nước, 10 ml dầu ăn, 10 ml dầu điều, nhóm gia vị 10 g (nước mắm/đường/hạt nêm/tiêu/tương ớt). Dầu điều có phương án thay bằng dầu ăn ở bước, không cộng cả hai phương án. Định lượng nước/gia vị thuộc recipe 1, không mượn recipe 2/3.
- **Safety:** nguồn chiên sơ trứng đến khi mặt vẫn ướt rồi nấu trong sốt khoảng 3 phút; **không có bằng chứng nhiệt độ tâm 71°C hoặc lòng đỏ/trắng chín hoàn toàn**. Reviewer an toàn phải phê duyệt hướng dẫn đo/chín cuối theo [SAFE-1], không in nguyên mốc 3 phút thành bảo đảm.
- **Rights:** chân bài ghi tham khảo hình ảnh và công thức từ các kênh YouTube Bếp Của Vợ, Covic Travel, Món Ăn Ngon. Chưa xác định ảnh/đoạn nào thuộc chủ thể nào, chưa có giấy phép từ từng chủ sở hữu; `image=null`, không tái sử dụng ảnh hoặc nguyên văn. **Form/QA:** chốt `egg-chicken-raw` **hoặc** `egg-duck-raw`, không alias; 10 g gia vị nhóm không phân bổ từng chất, hành tây piece→g unknown, 200 g cà chua là bảng nguyên liệu trước bước bỏ hạt nhưng g sau sơ chế chưa rõ. Tín hiệu trứng/cá từ nước mắm, các dị nguyên khác theo đúng nhãn SKU.

### 10 `dau-phu-sot-ca` — đậu phụ sốt cà chua
- **Primary [A10-1], DIRECT_OPEN 20/09 và 21/09:** Điện máy XANH, Lê Nguyễn Ngọc Lam 30/10/2023, **chỉ biến thể 1**, **2–3 người**: 3 miếng đậu hũ **chiên sẵn**, 2 quả cà chua, 2 muỗng canh dầu, 2 muỗng cà phê hạt nêm chay, bột ngọt **2 muỗng cà phê bảng / 1/2 muỗng cà phê bước**, 1 muỗng cà phê muối. Chuẩn bị 20 phút, nấu 15 phút; giữ hai con số mâu thuẫn chưa duyệt.
- **Phác thảo:** xào cà thành sốt, thêm đậu đã chiên, làm nóng đều và nêm sau khi reviewer giải quyết mâu thuẫn. `tofu-fried` ≠ `tofu-plain`, không trừ đậu trắng/đậu chiên chéo hoặc giả chuyển đổi g/miếng; `tomato-fresh-raw` khác sốt thành phẩm. Đậu nành là tín hiệu dương tính; dầu/hạt nêm chay cần thành phần theo SKU, không suy nhãn chay đồng nghĩa an toàn dị ứng. Không có quyền ảnh.

## Source register — thông tin có kiểm soát phiên truy cập

`DIRECT_OPEN-21` = mở được bằng công cụ trong lượt 21/09; `DIRECT_OPEN-20` = bằng chứng từ hồ sơ ngày 20/09 nhưng chưa mở lại lần này; `INDEX_ONLY-21` = đúng URL có nội dung ở index nhưng mở trực tiếp lỗi; `COMPARATOR` không dùng để đổ dữ liệu sang nguồn chính. Các URL không bảo đảm truy cập HTTP từ môi trường khác. Ngày và tác giả chỉ theo bản hiển thị, không phải chứng nhận chủ sở hữu quyền ảnh.

| Ref | URL | Vai trò / mức truy cập |
|---|---|---|
| A01-1 | https://www.dienmayxanh.com/vao-bep/cach-luoc-trung-ga-ngon-dung-thoi-gian-va-nhiet-do-de-boc-vo-23630 | Primary; DIRECT_OPEN-21; Nguyễn Cao Kiều Mi 10/12/2025 |
| A02-1 | https://www.dienmayxanh.com/vao-bep/cach-lam-banh-mi-trung-op-la-ngon-an-sang-kieu-moi-day-du-23491 | Primary; DIRECT_OPEN-21; Nguyễn Cao Kiều Mi 17/11/2025 |
| A03-1 | https://fptshop.com.vn/tin-tuc/dien-may/chao-thit-bam-175432 | Primary; DIRECT_OPEN-20; ngày tuyệt đối unknown; suất unknown |
| A03-2 | https://tiki.vn/blog/cach-nau-chao-thit-bam/ | Comparator cà rốt; DIRECT_OPEN-20; 04/05/2023 |
| A03-3 | https://www.dienmayxanh.com/vao-bep/cach-nau-chao-thit-bam-trung-ga-don-gian-thom-ngon-ho-tro-12649 | Comparator có trứng; DIRECT_OPEN-20; Phan Thanh Trầm 27/08/2021 |
| A03-4 | https://www.bluestone.com.vn/blogs/vao-bep/chao-suon-heo-thit-bam | Comparator đúng món không rượu; DIRECT_OPEN-21; bài hai món, cập nhật 02/09/2025 |
| A04-1 | https://www.dienmayxanh.com/vao-bep/cach-nau-chao-ga-bang-noi-com-dien-00489 | Primary; DIRECT_OPEN-21; Đoàn Huỳnh Bảo Duy 23/05/2023 |
| A04-2 | https://www.dienmayxanh.com/vao-bep/cach-nau-chao-ga-nguyen-con-ngot-mem-thit-khong-bi-bo-chao-23568 | Comparator gà nguyên + gỏi; chưa tái mở lượt 21/09 |
| A04-3 | https://www.cet.edu.vn/cach-nau-chao-ga | Comparator hai cách; DIRECT_OPEN-21; không hỗ trợ chứng nhận chín/nước |
| A05-1 | https://www.dienmayxanh.com/vao-bep/2-cach-lam-mi-xao-rau-cai-thanh-dam-ngon-ngot-don-gian-doi-vi-08327 | Primary cách 1; INDEX_ONLY-21 (timeout), title hiện 3 cách; Lương Thị Thanh Trúc 28/01/2022 |
| A06-1 | https://www.dienmayxanh.com/vao-bep/com-chien-trung-cuc-ngon-cho-mua-mua-00365 | Primary; DIRECT_OPEN-21; Đoàn Huỳnh Bảo Duy 03/05/2021 |
| A07-1 | https://www.dienmayxanh.com/vao-bep/cach-do-xoi-hoa-cau-xoi-do-xanh-deo-ngon-chi-3-nguyen-lieu-22704 | Primary; DIRECT_OPEN-21; Bùi Kim Tuyền 08/04/2025 |
| A07-2 | https://dienmaycholon.com/mon-ngon/cach-nau-xoi-dau-xanh-bang-cho | Comparator khác tỷ lệ; DIRECT_OPEN-20; tác giả/ngày unknown |
| A08-1 | https://cookpad.com/vn/cong-thuc/7594007 | Primary; INDEX_ONLY-21 (cache miss); Kim Ngân 17/03/2019 |
| A08-2 | https://www.dienmayxanh.com/vao-bep/bo-tui-cac-meo-hap-khoai-lang-ngon-ngot-va-van-giu-duoc-chat-11124 | Hướng dẫn kỹ thuật; DIRECT_OPEN-20; Nguyễn Thị Bích Phượng 24/06/2021 |
| A08-3 | https://vnexpress.net/doi-song-cooking-ba-dieu-can-nho-khi-hap-khoai-lang-4681259.html | Comparator kỹ thuật; provenance chưa hoàn chỉnh |
| A08-4 | https://cookpad.com/vn/cong-thuc/7580173 | Comparator mẻ 1 kg không suất; DIRECT_OPEN-21; Nguyễn Thị Lan Anh 13/03/2019 |
| A09-1 | https://www.dienmayxanh.com/vao-bep/3-cach-lam-trung-chien-ca-chua-kim-chi-va-rau-cu-cuc-ngon-don-04218 | Primary cách 1; INDEX_ONLY-21 (timeout); Nguyễn Ngọc Phương Trinh 14/05/2024; 3 nguồn YouTube đề cập trong bài |
| A10-1 | https://www.dienmayxanh.com/vao-bep/cach-lam-dau-hu-sot-ca-chua-chay-don-gian-de-lam-cho-bua-com-10227 | Primary cách 1; DIRECT_OPEN-21; Lê Nguyễn Ngọc Lam 30/10/2023 |

## An toàn, phạm vi dị ứng, bản quyền và đối chiếu schema v1

- **[SAFE-1]** https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures (DIRECT_OPEN-21): gia cầm tối thiểu 165°F/74°C, thịt heo xay 160°F/71°C, món trứng hỗn hợp 160°F/71°C; trứng nguyên quả dùng lòng đỏ và lòng trắng đông đặc. Các số này là hướng dẫn cơ quan Hoa Kỳ, không là bằng chứng món trong nguồn đã được nấu đúng hoặc thay thế pháp luật Việt Nam. Thời gian 2/3 phút và chế độ nồi không đo được nhiệt tâm.
- **[SAFE-2]** https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/leftovers-and-food-safety (chỉ nguồn tra cứu đợt trước): thực phẩm dễ hỏng cần làm lạnh kịp thời; cơm nguội không rõ lịch sử bảo quản giữ unsafe/unknown, không cho allocate. **[SAFE-3]** khuyến nghị vệ sinh dụng cụ, không rửa gà/thịt sống gây bắn nhiễm chéo: cần reviewer đối chiếu tài liệu an toàn áp dụng từng món; không chép máy móc lời khuyên rửa sống trên site công thức.
- **Quyền nội dung:** Không có ảnh, nguyên văn hay giấy phép reuse nào đã được xác nhận cho 10 primary/comparator. `image=null`, `imageRights=unknown`, `publicationRights=needs_review`, không dùng ảnh hoặc bản gốc văn bản. A09 có ba chủ thể YouTube được site dẫn lại, phải truy nguồn/giấy phép riêng nếu muốn dùng tài sản media của họ. Chỉ lưu link và dữ kiện lượng ngắn, diễn đạt hướng dẫn độc lập (chưa thử bếp).
- **Đối chiếu contract đã merge:** `src/domain/types.ts` v1 của `main` quy định `Ingredient.form` purchased form, `skuId` tùy chọn chỉ khi đã xác minh, `allergenStatus` unknown/known với evidence; `allergenClearance` phải có danh sách từng dị nguyên đã đánh giá, đúng ID/form/SKU/source/reviewer/date. Bất cứ tín hiệu dị nguyên dựa trên tên thực phẩm không chứng minh được **absence** hay clearance ở mức SKU. `edibleYield:{kind:'unknown'}` khi chưa có nguồn từ trạng thái khối lượng mua sang phần ăn; chỉ gắn known khi có phương pháp/cân hai giai đoạn với nguồn hợp lệ và review. `Recipe.baseServings` là số bắt buộc, nên A03/A08 vẫn giữ Markdown, KHÔNG giả số để đẩy JSON. Source rightsStatus và rightsEvidence phải thể hiện đúng chứng cứ, không xem link công khai là licence. `purchaseQuantity` không phải làm tròn gói (T08 riêng). Không tạo JSON ở file research.

### Đề xuất AGY: identity/form/SKU phải xử lý ở PR riêng

| Nhóm | Candidate/form/bằng chứng cần có |
|---|---|
| Trứng | `egg-chicken-raw` khác `egg-duck-raw` (A09 chọn một); `egg-chicken-boiled` là output không dùng mua đồng thời; SKU trứng thực chỉ có khi định danh nhãn/loại/cỡ. |
| Gạo | `rice-regular-dry`/`rice-glutinous-dry`/`rice-cooked` tách biệt; A04 chỉ nói “gạo”, không chốt tẻ; `rice-cooked` cần lịch sử bảo quản lô. |
| Đậu, khoai, đậu phụ | `mung-bean-split-dry` khác whole; `sweet-potato-raw` khác steamed, edibleYield unknown; `tofu-fried` khác `tofu-plain`; không trừ/gộp liên dạng. |
| Rau, thịt, mì | `mustard-greens-fresh` cho **cải bẹ xanh**, khác `choy-sum-fresh`; `chicken-breast-raw` khác gà nguyên; `pork-minced-raw` cần cut nếu nguồn nói rõ; mì 2 gói SKU unknown, g/gói unknown. |
| Gia vị, nước và derived | Dầu gói mì là lựa chọn thuộc SKU, không tự coi 2 gói bằng 2 tbsp; nước/dầu/bột ngô A04 unknown; sốt cà/xôi/thịt gà chín là output không tự shopping thêm; dầu hào, xì dầu, nước mắm, dầu mè, hạt nêm phải có nhãn thực từng SKU. |
| Dị nguyên | Trứng, lúa mì, đậu nành, cá, hàu/nhuyễn thể, mè và nhiễm chéo: chỉ ghi hazard có căn cứ thành phần/nhãn; chưa có clearance tag-by-tag, không gắn `allergenStatus:'known'` nếu chưa có evidence theo v1. |

## Handoff và hành động còn lại

1. **Research A:** cập nhật hồ sơ/nguồn, đối chiếu QA #18/#25 và mở trực tiếp những URL truy cập được; đợt 21/09 vẫn không mở trực tiếp A05/A08/A09. Không có thử bếp, cân mẻ, giám định nhãn SKU hoặc chứng từ copyright; không viết kết luận PASS cho các gate đó.
2. **AGY:** tham khảo register bổ sung A03-4/A04-3/A08-4, chốt candidate IDs theo contract v1/nguồn **trong file AGY sở hữu**; tạo PR JSON tách PR #5 nếu có nguồn thật; source records `rightsStatus` không được suy ra từ tên tác giả. Không chép ratio/yield hoặc clearance giả. Nếu nguồn không có baseServings, không tạo Recipe JSON cho món đó.
3. **QA + reviewer:** xác nhận chọn biến thể từng món, phương pháp thịt gà đạt 74°C, trứng chín, storage xôi/cơm, 3 blocked số suất/quantity; kiểm quyền văn bản/ảnh và nhãn từng SKU, sau đó re-review PR #7. **Owner** quyết chính sách rượu chỉ khi chọn biến thể FPT; có phương án BlueStone không rượu nhưng suất riêng vẫn chưa rõ.

**Kết quả:** nghiên cứu `10/10`; nghiên cứu `blocked=3` (#03/#04/#08), `needs_review=7`, QA `HOLD=10/10`, `verified=0`, `published=0`. PR #7 giữ draft/unmerged; chỉ nghiên cứu được cập nhật, không đồng nghĩa công thức được duyệt hoặc sản phẩm chạy.

# Solar Master Chef — hồ sơ nghiên cứu Batch A (#01–10)

**Cập nhật:** 2026-09-21; **owner:** Research A; [draft PR #7](https://github.com/MMSsy596/Solar_Master_Chef/pull/7), Issue #4. Đối chiếu `main` tại `19fe4c85cc61a5f36bc95770b6e78f2ee251b0f5` (commit #32 chỉ thêm tài liệu giao việc), T02 v1 đã merge PR #19. Đã đọc QA [PR #29](https://github.com/MMSsy596/Solar_Master_Chef/pull/29) HEAD `5061a9d0c3c58db2a5c3c4429ecaec307e764480` và AGY data [PR #30](https://github.com/MMSsy596/Solar_Master_Chef/pull/30) HEAD `888f6eb45a9f109b6f1066b2c50cfac16aac14e8`; dữ liệu AGY chưa merge/không phải phê duyệt món. **Nghiên cứu 10/10; blocked 3 (#03/#04/#08); needs_review 7; QA HOLD 10/10, verified=0, published=0.** Đây chỉ là Markdown nghiên cứu, không phải JSON phát hành.

**Cấp độ bằng chứng:** `DIRECT_OPEN`: thực sự mở được URL chính bằng công cụ ở lần nêu rõ; `INDEX_ONLY`: truy vấn cho chi tiết nhưng mở chính URL thất bại, không suy HTTP status; `COMPARATOR`: bài có công thức/tác giả/biến thể khác, không trộn khẩu phần, lượng hoặc phương pháp. Không suy piece/pack/chén→g, g↔ml, raw→cooked, phần mua→phần ăn, dinh dưỡng hoặc license. Dữ kiện nguồn dưới đây **không phải** khuyến nghị an toàn hay kết quả thử bếp. Lần tra cứu gốc 20/09, lượt 21/09 và hậu kiểm task queue cùng ngày được phân biệt rõ.

## Ma trận kết luận và người xử lý

| # / recipe_id | Research / QA | Dữ kiện nguyên gốc còn thiếu hoặc hành động cần thiết |
|---|---|---|
| 01 `trung-luoc` | needs_review / HOLD | 10 trứng không phải 10 suất; muối bảng 1 tbsp khác bước 1 tsp; cỡ trứng, chanh và mức chín. A + QA. |
| 02 `banh-mi-op-la` | needs_review / HOLD | 2 người; cà rốt chỉ xuất hiện trong bước; lòng đào không được chấp nhận là mặc nhiên an toàn; SKU bánh/sốt chưa rõ. A + AGY + QA. |
| 03 `chao-thit-bam` | **blocked / HOLD** | FPT không ghi suất, có 15 ml rượu; phương án BlueStone không có rượu nhưng 2–4 suất ghi ở bài chứa hai món, chưa chứng minh suất riêng. A + Owner + QA. |
| 04 `chao-ga` | **blocked safety / HOLD** | 2 người, gà 50 g, gạo 100 g; thiếu nước/bột ngô/dầu; thêm gà rồi đun ~2 phút không chứng minh 74°C tâm. A + QA. |
| 05 `mi-xao-rau` | needs_review / HOLD | Primary INDEX_ONLY; 2 tbsp dầu **hoặc** 2 gói dầu mì; SKU, g/gói, ml/gói, nhãn và cải bẹ xanh. A + AGY. |
| 06 `com-rang-trung` | needs_review / HOLD | 3 người, 3 chén cơm chín; g/chén và lịch sử bảo quản unknown, không phân bổ lô không rõ an toàn. A + QA. |
| 07 `xoi-dau-xanh` | needs_review / **HOLD** | 500 g nếp + 150 g đậu, 3–4 người; dạng đậu chọn một; nguồn còn gợi ý tách hai lần hấp qua đêm, không có quy trình làm lạnh. A + AGY + QA. |
| 08 `khoai-lang-hap` | **blocked quantity / HOLD** | Primary 5 phần chỉ ghi “vài củ”; comparator 1 kg không số suất; thiếu khối lượng mua/ăn/yield cùng mẻ. A + QA. |
| 09 `trung-chien-ca-chua` | needs_review / HOLD | Primary INDEX_ONLY; 4 trứng gà **hoặc** vịt; 10 g nhóm gia vị chưa phân bổ; độ chín cuối và rights 3 YouTube unknown. A + AGY + QA. |
| 10 `dau-phu-sot-ca` | needs_review / HOLD | 2–3 người; đậu chiên sẵn khác đậu trắng; bột ngọt 2 tsp bảng khác 1/2 tsp bước, không có g/miếng. A + AGY + QA. |

## Hồ sơ từng món: nguồn chính, thông tin gốc và giới hạn

### 01 `trung-luoc` — trứng luộc

- **[A01-1], DIRECT_OPEN 20/09 và lượt nghiên cứu 21/09:** Điện máy XANH, biên tập Nguyễn Cao Kiều Mi, 10/12/2025, URL trong register. Bảng: 10 trứng gà, 1 chanh, 1 muỗng canh muối; bước: **1 muỗng cà phê muối**. Chuẩn bị 5 phút, chế biến 10 phút theo bài nhưng số trứng ≠ số suất, mốc thời gian không cho tất cả cỡ trứng.
- **Phác thảo biên tập chưa thử:** nồi và dụng cụ vớt; kiểm vỏ, nấu trứng nguyên vỏ và kiểm lòng trắng/lòng đỏ đông đặc theo [SAFE-1], làm nguội phù hợp. Không dùng màu, đũa hoặc thời gian chung để bảo đảm chín. Mua `egg-chicken-raw`, trứng luộc là output; chanh chưa chắc `lime-fresh` hay `lemon-fresh`. Tín hiệu dị nguyên **trứng**; chưa rõ cỡ, gram ăn được, suất, định lượng muối cuối và ảnh có phép.

### 02 `banh-mi-op-la` — bánh mì trứng ốp la

- **[A02-1], DIRECT_OPEN 20/09 và lượt nghiên cứu 21/09:** Điện máy XANH, Nguyễn Cao Kiều Mi, 17/11/2025, **2 người**: 5 trứng, 2 ổ bánh, 1 cà chua, 1 khoai tây, 2 củ hành, 3 tép tỏi, hành/ngò, dầu, xì dầu, dầu hào và gia vị “ít”. Cà rốt được dùng trong bước nhưng **không lượng ở bảng**; không tự thêm g. Gợi ý lòng đào 2–3 phút không phải an toàn mặc định.
- **Phác thảo:** chảo/dao/thớt/tô, chế biến rau và làm chín trứng đến mức reviewer duyệt, dùng với bánh mì. `egg-chicken-raw`, `tomato-fresh-raw`; `bread-wheat-baguette` chỉ là candidate khi xác nhận loại ổ. Trứng/lúa mì là tín hiệu; xì dầu có thể đậu nành/lúa mì, dầu hào có thể nhuyễn thể theo SKU. Chưa có g/ổ, loại hành, lượng cà rốt, gia vị, phương pháp chín hoặc quyền ảnh.

### 03 `chao-thit-bam` — cháo thịt bằm [BLOCKED]

- **Primary [A03-1], DIRECT_OPEN trong hồ sơ ban đầu (KHÔNG mở lại trực tiếp ở lượt bổ sung):** FPT Shop, byline Hải Phạm AGY ghi nhận, chỉ có thời gian hiển thị tương đối; ngày tuyệt đối unknown. Công thức không trứng; **suất unknown**, một mẻ: thịt heo bằm 150 g (vai **hoặc** thăn, phải chọn cut), gạo tẻ 100 g, nước 500 ml có thể tăng, nước tương nhạt 15 ml, **rượu nấu ăn 15 ml**, dầu mè 7 ml, dầu ăn 30 ml, hành tây 1/2 củ, tiêu trắng một nhúm, muối/hành lá/ngò “ít”. Bước lại ghi hành tây 50 g: không xem 1/2 củ↔50 g là phép quy đổi đã xác minh.
- **Comparators tách biệt:** [A03-2] Tiki 04/05/2023 biến thể cà rốt, gạo 1 bát/thịt 100 g/cà rốt 1 củ, suất không rõ; [A03-3] Điện máy XANH 27/08/2021 là cháo **có trứng**, 2 người: không xóa trứng để giả công thức không trứng. [A03-4] BlueStone bài hai cách cháo sườn và cháo thịt bằm (mở trực tiếp ở lượt nghiên cứu trước; tra lại đúng URL bằng tìm kiếm 21/09): phần thịt bằm nêu heo 150 g, gạo tẻ 100 g, nếp 20 g tùy chọn, cà rốt 1/2 củ, hành tím 2 củ, dầu 1 tbsp, nước 1–1,2 lít, gia vị vừa đủ. Không thấy rượu/trứng ở biến thể này. **“2–4 người” chỉ xuất hiện cho bài gồm hai cách**; chưa có bằng chứng source gán baseServings chính xác cho riêng mẻ thịt bằm. Không dùng nước/cà rốt/khẩu phần của BlueStone để điền công thức FPT.
- **Quyết định cần reviewer:** (A) giữ FPT, phải lấy số suất đáng tin hoặc cook-test cân thực tế và Owner quyết chính sách rượu; (B) chọn hẳn BlueStone *không rượu*, vẫn phải xác minh suất riêng và chốt gạo nếp tùy chọn/khối lượng cà rốt; không trộn hai bài. Thịt xay cần nguồn an toàn [SAFE-1]; hướng dẫn rửa thịt sống ở BlueStone không được đưa vào bản công khai [SAFE-3]. Nước tương/dầu mè/seasoning phải kiểm nhãn SKU; dị ứng đậu nành/lúa mì/mè chỉ là tín hiệu, clearance chưa có. **Vẫn blocked, không tạo Recipe JSON vì `baseServings` bắt buộc.**

### 04 `chao-ga` — cháo gà [BLOCKED SAFETY]

- **Primary [A04-1], DIRECT_OPEN 20/09 và đã mở lại chính URL ở lượt hiện tại:** Điện máy XANH, Đoàn Huỳnh Bảo Duy 23/05/2023, **2 người**: gạo 100 g không rõ tẻ/nếp, ức gà 50 g, nấm hương khô 5 g, xà lách 3 lá, gừng 3 lát, gia vị hỗn hợp 10 g (muối/đường/hạt nêm), chuẩn bị 1 giờ 20 phút/chế biến 30 phút. **Lượng nước cho vào nồi = unknown ml; dầu ăn = unknown ml; bột ngô để ướp = unknown g** (nằm ở bước, không có lượng trong bảng). Hạt nêm/muối/đường trong nhóm 10 g cũng chưa phân bổ từng loại. Gà sống được thả khi cháo đã chuyển Warm rồi cho nấm và nấu tiếp ~2 phút, không có kiểm tra nhiệt tâm; [A04-1] không tự chứng minh an toàn.
- **Comparators không thay định lượng nguồn chính:** [A04-2] gà nguyên con ~2 kg và gỏi, 4–6 người là biến thể khác. [A04-3] CET có hai cách, cách 1 dùng 200 g gạo/200 g gà/10 g nấm, cách 2 dùng 100 g gạo/50 g ức/5 g nấm; lượng nước vẫn không rõ. [A04-4] Điện Máy Chợ Lớn (mở trực tiếp lượt này) cũng nói 100 g gạo/50 g ức/5 g nấm, 2 người, định lượng muối 1 tsp/hạt nêm 1 tsp/đường 1/2 tsp và gợi tỷ lệ nước chung 1:6–8; **không chứng minh là một thử nghiệm độc lập** vì lời bài và trình tự rất giống nguồn gốc, vẫn không cho lượng bột ngô/dầu cụ thể, cũng gợi rửa gà và nấu ~2 phút. Không lấy 1:6–8, thời gian hoặc nhóm gia vị của [A04-4] đổ vào [A04-1].
- **Đề xuất quy trình có điều kiện để QA thử, KHÔNG coi đã giải block:** phân loại input `chicken-breast-raw` theo đúng cut, xác nhận skin/bone/form và SKU gia vị; dùng dụng cụ tách sống/chín, không rửa gà sống; nấu gà và **đo phần tâm dày nhất đạt 74°C/165°F** theo FoodSafety.gov [SAFE-1], dùng nồi Cook hoặc phương pháp đo được chứ không mặc nhiên chế độ Warm/2 phút là đạt. Reviewer phải chốt lượng nước/dầu/bột ngô bằng nguồn hoặc cook-test, loại gạo, phép phân bổ nhóm gia vị và thời điểm kiểm tâm; ghi kết quả thực nghiệm có người thực hiện/ngày/thiết bị nếu làm. Không suy rằng ức gà 50 g đã chín chỉ bằng thời gian hay màu; chưa thể xuất bản.

### 05 `mi-xao-rau` — mì xào rau [INDEX_ONLY]

- **Primary [A05-1]:** Điện máy XANH bài mang tiêu đề “3 cách”, slug cũ `2-cach`; chỉ lấy **cách 1**. Direct open timeout ở QA #29 và lượt hiện tại; indexed text ghi biên tập Lương Thị Thanh Trúc, ngày 28/01/2022 theo hồ sơ: **2 người**, 2 gói mì, cải bẹ xanh 400 g, 4 hành tím, 1 tbsp dầu hào, **2 tbsp dầu ăn HOẶC 2 gói dầu của mì**, muối/hạt nêm/tiêu “ít”; bước 1 tsp hạt nêm + 1/2 tsp tiêu. Không đổi ml của dầu gói sang thìa, **không cộng hai nguồn dầu**. Trứng ốp la chỉ garnish tùy chọn, không tự thêm giỏ.
- **Đối chiếu mới:** FPT Shop `https://fptshop.com.vn/tin-tuc/dien-may/mi-xao-rau-cai-177805/` có index 2 gói mì/400 g cải/4 hành/1 tbsp dầu hào/2 tbsp dầu nhưng biến thể **đưa một trứng ốp thành phần nguyên liệu**; direct open lượt này cache miss. Các trang vuonxanhpho/dalattungtrinh/hayan hiển thị đoạn văn gần như cùng nguồn DMX, chưa chứng minh độc lập hoặc quyền tái bản. **Không dùng chúng để nâng hạng direct-open của primary hay tự chốt tính optional của trứng.**
- **Form/QA:** cải bẹ xanh ≠ `choy-sum-fresh`; đề xuất `mustard-greens-fresh` sau AGY định danh. Mì phải có đúng SKU, khối lượng/gói và thành phần từng gói mì/gói dầu/gói nêm; dấu hiệu lúa mì và dầu hào có nhuyễn thể, các nhãn khác chưa có chứng cứ. Rửa/sơ chế rau, làm mềm mì theo nhãn sản phẩm rồi xào; hướng dẫn chưa được thử. Ghi nhận dầu hai nhánh mutually exclusive trong Markdown, không tự encode thành một quantity JSON hợp đồng v1. **INDEX_ONLY + QA HOLD.**

### 06 `com-rang-trung` — cơm rang trứng

- **[A06-1], DIRECT_OPEN trong hai lượt nghiên cứu trước:** Điện máy XANH, Đoàn Huỳnh Bảo Duy 03/05/2021, **3 người**: cơm nguội **3 chén** (đã nấu, không phải gạo khô), trứng gà 2, hành lá 1 nhánh, hành tím 1 củ, nước mắm 1 tbsp, dầu ăn 2 tbsp, hạt nêm/tiêu ít; chuẩn bị 10 phút, nấu 15 phút. `rice-cooked` khác `rice-regular-dry`; chén→g unknown, không tự tạo raw→cooked yield.
- **Bằng chứng an toàn độc lập mới [SAFE-4]:** HealthyWA (đã mở trực tiếp lượt này) ghi cơm nấu có thể mang bào tử *Bacillus cereus*; nấu/hâm lại không hủy mọi bào tử/độc tố đã sinh, mùi/vẻ ngoài không xác nhận an toàn; làm nguội nhanh, chia hộp nông sạch, giữ lạnh dưới 5°C hoặc nóng trên 60°C. FSANZ [SAFE-5] lưu ý thực phẩm tinh bột chín và ăn thừa, chia mẻ nhỏ và làm lạnh sớm. Chỉ cấp phát tồn cơm có lịch sử nấu/làm lạnh/bảo quản đáng tin; lô unknown/unsafe phải loại khỏi available, không xem rang nóng là biện pháp cứu. Dị nguyên: trứng, cá theo nước mắm, gia vị khác theo nhãn SKU. Không trial/ảnh phép.

### 07 `xoi-dau-xanh` — xôi đậu xanh [QA HOLD, không dùng overnight mặc định]

- **Primary [A07-1], DIRECT_OPEN hai lượt nghiên cứu trước:** Điện máy XANH/Bùi Kim Tuyền 08/04/2025, xôi hoa cau 3 nguyên liệu, **3–4 người:** 500 g gạo nếp, 150 g đậu xanh, muối 1 tsp; cho đậu nguyên hạt đãi vỏ **hoặc** đậu tách vỏ, phải chọn một purchase form. Ngâm 6 giờ, hấp đầu 30 phút, nghỉ/nguội khoảng 40 phút, hấp lại 20 phút; nguồn còn gợi ý hấp tối/hấp lại sáng nhưng **không có quy trình làm lạnh an toàn qua đêm**.
- **Comparator [A07-2] Điện máy Chợ Lớn:** 4–5 người, nếp 500 g/đậu đã cà 200 g/muối 1/2 tsp/dầu hoặc mỡ gà 2 tbsp, thời gian và thành phần khác; không ghép đậu 200 g vào primary, không tự gắn nhãn chay cho mẻ có mỡ gà.
- **Xử lý phát hiện QA #29 bằng nguồn an toàn mới:** [SAFE-4] HealthyWA và [SAFE-5] FSANZ về cơm/tinh bột chín; [SAFE-6] CFS Hong Kong hướng dẫn món cơm nấu chín giữ nóng ≥60°C hoặc làm lạnh ngay, chia phần/hộp nông, tránh để lâu nhiệt độ phòng do *B. cereus* và độc tố bền nhiệt. Đây là **nguyên tắc an toàn tương tự cho xôi**, không phải thử nghiệm đã xác nhận chính mẻ xôi/ngâm đậu. **Loại phương án “hấp tối → để qua đêm tại nhiệt độ phòng → hấp sáng” khỏi mọi hướng dẫn đề xuất.** Phương án thử bếp đề nghị làm hai lượt và phục vụ **trong cùng phiên**, reviewer giám sát thực tế giai đoạn nghỉ ~40 phút và kiểm soát thời gian/nhiệt; nếu muốn overnight phải lập quy trình làm nguội nhanh, làm lạnh/giữ nhiệt với đo thực tế và thẩm định riêng, không xem hấp lần hai là khử độc tố. Chưa có xác nhận 40 phút nguội là an toàn cho mọi mẻ; vẫn QA HOLD và cần chọn dạng đậu, g/suất, quyền hình ảnh.

### 08 `khoai-lang-hap` — khoai lang hấp [BLOCKED QUANTITY / INDEX_ONLY]

- **Primary [A08-1]:** Cookpad/Kim Ngân 17/03/2019, ghi **5 phần ăn** nhưng khoai lang chỉ “vài củ”, nước, thời gian 50–60 phút. Direct URL QA #29 và lần hiện tại **cache miss**; index có công thức nhưng chưa xác minh toàn trang. Không có số củ, gram mua, kích thước, gram ăn hay edible yield.
- **Comparators tách biệt:** [A08-2] Điện máy XANH mẹo hấp (không số suất); [A08-3] VnExpress kỹ thuật hấp 15–20 phút không tương đương thời gian primary; [A08-4] Cookpad/Nguyễn Thị Lan Anh 13/03/2019 (đã mở ở nghiên cứu trước) một mẻ **1 kg** khoai hấp cách thủy 20–25 phút nhưng **không ghi số suất/yield**. Tra cứu bổ sung các trang hấp/nướng/làm bánh khoai khác không tìm được công thức **món khoai hấp thuần** đồng thời có gram đầu vào và suất tương ứng với primary; món luộc, sấy, nướng phô mai, bánh khoai không được mượn số.
- **Phác thảo thử bếp chưa thực hiện:** ghi giống/cỡ; cân toàn bộ củ mua cả vỏ trước làm sạch, ghi phần bỏ đi và khối lượng ăn được sau hấp; phân khẩu phần rõ bằng cân; kiểm mềm/chín với phương pháp đã chọn; lưu giờ/người/thiết bị, đơn vị khối lượng và ảnh tự chụp có quyền nếu được cho phép. Những dữ liệu này là **đề xuất thu thập**, KHÔNG được ghi như đã có. `sweet-potato-raw` là đầu vào, hấp chín là output; nước xửng không cộng vào trọng lượng ăn. **Không suy 1 kg/5 người, edibleYield=1 hay mốc nấu cho mọi cỡ; blocked tới khi có nguồn cùng biến thể đầy đủ hoặc kết quả cân và QA độc lập.**

### 09 `trung-chien-ca-chua` — trứng chiên cà chua [INDEX_ONLY]

- **Primary [A09-1] Điện máy XANH cách 1/3:** biên tập Nguyễn Ngọc Phương Trinh 14/05/2024 theo index, **3 người**: 200 g cà chua (100 g quả lớn + 100 g quả bi), 1 hành tây, 4 trứng **gà hoặc vịt**, hành tím 10 g, hành/ngò 20 g, nước 50 ml, dầu ăn 10 ml, dầu điều 10 ml, nhóm gia vị 10 g (nước mắm, đường, hạt nêm, tiêu, tương ớt). Dầu điều có lựa chọn dầu ăn thay thế theo bước; các nhánh thay thế không được cộng. Chưa biết gram cà sau bỏ hạt, piece→g hành. Direct open QA #29 và lượt hiện tại **timeout**, vẫn INDEX_ONLY.
- **Safety/rights:** trứng còn ướt sau chiên sơ rồi đun trong sốt khoảng 3 phút; không có chứng cứ lòng trắng/lòng đỏ hoàn toàn chín hoặc món trứng hỗn hợp đạt 71°C/160°F [SAFE-1]. Chốt trứng gà **hoặc** vịt; nhóm gia vị 10 g chưa phân rã nên chưa tính mua từng chất. Bài ghi tham khảo hình/công thức từ YouTube **Bếp Của Vợ, Covic Travel, Món Ăn Ngon**; không biết từng ảnh/asset thuộc ai, chưa có permission, không sao chép ảnh/video/nguyên văn. Tín hiệu trứng và cá từ mắm, nhãn seasoning/SKU unknown. QA cần kiểm độ chín cuối và nguồn ảnh thực tế. Không coi trang mirror/đoạn index là bằng chứng ownership hay source direct.

### 10 `dau-phu-sot-ca` — đậu phụ sốt cà chua

- **[A10-1], DIRECT_OPEN hai lượt nghiên cứu trước:** Điện máy XANH, Lê Nguyễn Ngọc Lam 30/10/2023, chỉ biến thể 1, **2–3 người**: 3 miếng đậu hũ **chiên sẵn**, 2 cà chua, dầu 2 tbsp, hạt nêm chay 2 tsp, muối 1 tsp, bột ngọt **2 tsp ở bảng** nhưng **1/2 tsp ở bước**; chuẩn bị 20 phút/chế biến 15 phút. Reviewer giữ cả hai lượng mâu thuẫn, không tự chọn. `tofu-fried` input khác `tofu-plain` và không tự tạo chuyển đổi; `tomato-fresh-raw` khác sốt output. Chưa rõ g/miếng, g/quả; tín hiệu đậu nành, nhãn hạt nêm/dầu thực chưa có; không ảnh phép.

## Source register: URL thật, vai trò, cấp độ truy xuất

**Các mức DIRECT_OPEN cũ là bằng chứng hồ sơ trước**, không có nghĩa các URL ấy đều được mở lại ở lượt mới. Lượt bổ sung 21/09 chỉ mở lại primary A04 thành công; A05/A09 timeout và A08 cache miss; A03/nguồn khác tra qua tìm kiếm, không gọi DIRECT_OPEN mới. Chính sách rights của 10 nguồn chính: ảnh/nguyên văn không có bằng chứng cấp phép; chỉ lưu URL/dữ kiện ngắn, biên tập độc lập.

| ID | URL | Vai trò / chứng cứ |
|---|---|---|
| A01-1 | https://www.dienmayxanh.com/vao-bep/cach-luoc-trung-ga-ngon-dung-thoi-gian-va-nhiet-do-de-boc-vo-23630 | Primary; DIRECT_OPEN đợt trước; Nguyễn Cao Kiều Mi 10/12/2025 |
| A02-1 | https://www.dienmayxanh.com/vao-bep/cach-lam-banh-mi-trung-op-la-ngon-an-sang-kieu-moi-day-du-23491 | Primary; DIRECT_OPEN đợt trước; Nguyễn Cao Kiều Mi 17/11/2025 |
| A03-1 | https://fptshop.com.vn/tin-tuc/dien-may/chao-thit-bam-175432 | Primary no-egg wine; DIRECT_OPEN đợt trước, index lượt này; byline Hải Phạm, ngày tuyệt đối unknown |
| A03-2 | https://tiki.vn/blog/cach-nau-chao-thit-bam/ | Comparator cà rốt; DIRECT_OPEN đợt trước, 04/05/2023 |
| A03-3 | https://www.dienmayxanh.com/vao-bep/cach-nau-chao-thit-bam-trung-ga-don-gian-thom-ngon-ho-tro-12649 | Comparator có trứng; DIRECT_OPEN đợt trước, Phan Thanh Trầm 27/08/2021 |
| A03-4 | https://www.bluestone.com.vn/blogs/vao-bep/chao-suon-heo-thit-bam | Comparator không rượu; DIRECT_OPEN đợt trước, index lượt này, bài có 2 cách, suất riêng unknown |
| A04-1 | https://www.dienmayxanh.com/vao-bep/cach-nau-chao-ga-bang-noi-com-dien-00489 | Primary ức nồi cơm; DIRECT_OPEN lượt này, Đoàn Huỳnh Bảo Duy 23/05/2023 |
| A04-2 | https://www.dienmayxanh.com/vao-bep/cach-nau-chao-ga-nguyen-con-ngot-mem-thit-khong-bi-bo-chao-23568 | Comparator gà nguyên con; truy xuất lịch sử, không tái kiểm lượt này |
| A04-3 | https://www.cet.edu.vn/cach-nau-chao-ga | Comparator hai cách; DIRECT_OPEN lịch sử, index lượt này; chưa có bằng chứng an toàn tâm |
| A04-4 | https://dienmaycholon.com/mon-ngon/cach-nau-chao-ga-bang-noi-com-dien | Comparator phương pháp rất giống; DIRECT_OPEN lượt này, biên tập Lê Linh 17/09/2025; không chứng minh độc lập/đủ lượng |
| A05-1 | https://www.dienmayxanh.com/vao-bep/2-cach-lam-mi-xao-rau-cai-thanh-dam-ngon-ngot-don-gian-doi-vi-08327 | Primary cách 1; INDEX_ONLY lượt này timeout, title 3 cách; metadata cần đối chiếu QA |
| A05-2 | https://fptshop.com.vn/tin-tuc/dien-may/mi-xao-rau-cai-177805/ | Comparator có trứng trong bảng; INDEX_ONLY lượt này cache miss, không giống hoàn toàn primary |
| A06-1 | https://www.dienmayxanh.com/vao-bep/com-chien-trung-cuc-ngon-cho-mua-mua-00365 | Primary; DIRECT_OPEN đợt trước, Đoàn Huỳnh Bảo Duy 03/05/2021 |
| A07-1 | https://www.dienmayxanh.com/vao-bep/cach-do-xoi-hoa-cau-xoi-do-xanh-deo-ngon-chi-3-nguyen-lieu-22704 | Primary 3 nguyên liệu; DIRECT_OPEN đợt trước, Bùi Kim Tuyền 08/04/2025 |
| A07-2 | https://dienmaycholon.com/mon-ngon/cach-nau-xoi-dau-xanh-bang-cho | Comparator 500/200 đậu, DIRECT_OPEN đợ trước, author/date unknown |
| A08-1 | https://cookpad.com/vn/cong-thuc/7594007 | Primary 5 phần/vài củ; INDEX_ONLY lượt này cache miss, Kim Ngân 17/03/2019 |
| A08-2 | https://www.dienmayxanh.com/vao-bep/bo-tui-cac-meo-hap-khoai-lang-ngon-ngot-va-van-giu-duoc-chat-11124 | Technical, không có suất; DIRECT_OPEN đợt trước |
| A08-3 | https://vnexpress.net/doi-song-cooking-ba-dieu-can-nho-khi-hap-khoai-lang-4681259.html | Technical/comparator phương pháp khác; tìm kiếm lượt này, tác giả Bảo Nhiên |
| A08-4 | https://cookpad.com/vn/cong-thuc/7580173 | Comparator mẻ 1 kg không suất; DIRECT_OPEN đợt trước; Nguyễn Thị Lan Anh 13/03/2019 |
| A09-1 | https://www.dienmayxanh.com/vao-bep/3-cach-lam-trung-chien-ca-chua-kim-chi-va-rau-cu-cuc-ngon-don-04218 | Primary cách 1, INDEX_ONLY lượt này timeout; Nguyễn Ngọc Phương Trinh 14/05/2024 qua index |
| A10-1 | https://www.dienmayxanh.com/vao-bep/cach-lam-dau-hu-sot-ca-chua-chay-don-gian-de-lam-cho-bua-com-10227 | Primary đậu đã chiên, DIRECT_OPEN đợt trước, Lê Nguyễn Ngọc Lam 30/10/2023 |

## Nguồn an toàn độc lập và giới hạn áp dụng

- **[SAFE-1] FoodSafety.gov**, https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures, mở trực tiếp ở lượt nghiên cứu trước: gia cầm 74°C/165°F, thịt xay heo 71°C/160°F, món trứng hỗn hợp 71°C/160°F; trứng nguyên quả chín cả lòng trắng/lòng đỏ. Mốc tham khảo Hoa Kỳ, không phải chứng cứ recipe đã đạt và không tự thay quy chuẩn áp dụng ở Việt Nam.
- **[SAFE-2] USDA FSIS**, https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/leftovers-and-food-safety, nguồn tra cứu đợt trước, direct open có lỗi 403: giữ guidance làm lạnh thực phẩm dễ hỏng kịp thời nhưng không nhận đã đọc trực tiếp lượt này.
- **[SAFE-3] USDA**, https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/poultry/chicken-farm-table, tham khảo về gà sống và tránh nhiễm chéo, nguồn cũ; reviewer đối chiếu lại theo phương pháp. Không chuyển lời khuyên rửa thịt/gà sống từ các blog vào hướng dẫn nấu an toàn.
- **[SAFE-4] HealthyWA**, https://www.healthywa.health.wa.gov.au/Articles/S_T/Safe-cooling-of-cooked-rice, **DIRECT_OPEN lượt mới**; cơm chín có thể mang bào tử B. cereus, không nhìn/ngửi để xác nhận an toàn; nấu lại không xóa mọi độc tố đã có; giữ nóng trên 60°C hoặc làm lạnh nhanh và bảo quản dưới 5°C, chia hộp nông. Áp dụng trực tiếp cho A06 cơm chín, *ngoại suy thận trọng* cho A07 xôi chín; review quy trình mẻ thực trước phát hành.
- **[SAFE-5] Food Standards Australia New Zealand**, https://www.foodstandards.gov.au/consumer/prevention-of-foodborne-illness/bacteria-foodborne-illness/bacillus-cereus, **DIRECT_OPEN lượt mới (trang HTML giản lược)**; nguy cơ với tinh bột chín, bào tử/độc tố chịu nhiệt; ăn ngay/giữ nóng ≥60°C, làm lạnh sớm và giữ tủ lạnh ≤5°C. Không chứng nhận món xôi cụ thể đã an toàn.
- **[SAFE-6] Centre for Food Safety Hong Kong**, https://www.cfs.gov.hk/english/trade_zone/safe_kitchen/Foods_that_need_extra_care.html, index cơ quan có hướng dẫn cơm chín, nhưng mở trực tiếp lượt này timeout: **INDEX_ONLY**; chỉ dẫn bổ trợ, không nâng lên direct evidence. Tài liệu [CFS Bacillus cereus fried rice](https://www.cfs.gov.hk/english/multimedia/multimedia_pub/multimedia_pub_fsf_192_03.html) đã tra được index; không coi có thử bếp riêng xôi.

## Đối chiếu schema v1 / AGY input JSON #30 (không sửa AGY file)

- `src/domain/types.ts` main: `Ingredient.form` là đúng purchased form; `skuId` chỉ khi kiểm chính xác; `allergenStatus:'known'` chỉ có evidence, clearance phải đúng **từng tag + ingredientId/form/SKU + reviewer/date/source**. Dấu hiệu trứng/đậu nành/lúa mì/cá/mè/nhuyễn thể **không** chứng minh absence các dị nguyên khác. `edibleYield:{kind:'unknown'}` khi chưa có cân giai đoạn mua/ăn; số `known` bắt buộc basis và nguồn review. `Recipe.baseServings` là số, nên A03/A08 chưa tạo recipe JSON. Source URL không đồng nghĩa rights granted; không có ảnh/nội dung nguyên văn được phép dùng.
- **AGY PR #30 HEAD 888f6eb4:** chỉ 7 đầu vào provisional: `egg-chicken-raw` piece, `rice-regular-dry`, `rice-glutinous-dry`, `mung-bean-whole-dry`, `tomato-fresh-raw`, `ginger-fresh`, `lemongrass-fresh`; `content/sources.json` 30 URL pointers, 0 recipe. Đây không phải catalog bao phủ tất cả món, metadata không chứng minh SKU hay allergen clearance.
- **Cần AGY đối chiếu:** A01 chanh lime/lemon; A02 bánh mì/rau củ/sốt nhãn; A03 `pork-minced-raw` đúng cut, onion 1/2 vs 50g và wine policy; A04 `chicken-breast-raw` form da/xương unknown, `rice-regular-dry` CHƯA được gán vì nguồn chỉ “gạo”, nấm khô/bột ngô/dầu; A05 `mustard-greens-fresh` ≠ `choy-sum-fresh`, mì theo SKU và hai nhánh dầu; A06 `rice-cooked` khác gạo khô, tồn thiếu lịch sử an toàn; A07 đậu nguyên/cà vỏ chưa chọn, không tạo ratio chuyển vỏ; A08 `sweet-potato-raw` với edibleYield unknown; A09 `egg-duck-raw` là nhánh khác `egg-chicken-raw`, cà lớn/bi có thể cần variant, nhóm gia vị 10g chưa phân; A10 `tofu-fried` mua sẵn khác `tofu-plain`, g/miếng chưa biết. Các đầu ra luộc/hấp/sốt không tự mua trùng. Không tự tạo nhãn, alias, conversion, SKU hoặc source assertions trong batch này.
- **Quyền:** 10/10 primary photo/original prose không có chứng từ tái sử dụng; A09 còn dẫn ba kênh YouTube phải truy asset→creator→permission. Chỉ dùng URL/metadata và phác thảo diễn đạt độc lập; ảnh phải tự làm và có quyền hoặc không dùng. Không tuyên bố không có dị nguyên vì không thấy ghi trong bài.

## Checklist bàn giao (không phải acceptance món)

- [x] Đối chiếu chính gói việc 21/09, QA #29, AGY #30 và contract đã merge, không sửa file owner khác.
- [x] Giữ một primary mỗi món, comparator tách biệt; nêu chính xác A03/A04/A08 thiếu suất/safety/gram, không ghép mẻ.
- [x] Retry đúng 3 URL INDEX_ONLY của Batch A: A05 và A09 timeout, A08 cache miss. Các comparator hoặc index không đổi cấp độ primary.
- [x] Thêm bằng chứng an toàn cơ quan cho A06/A07; bỏ đề xuất xôi hấp hai buổi để qua đêm không kiểm nhiệt; chưa tự ký duyệt 40 phút.
- [ ] Cần QA độc lập source/safety/rightsholder/SKU, cân/thử bếp, reviewer acceptance; chưa có.
- [ ] CI exact-head sau commit cần xem GitHub Actions trước khi tuyên bố PASS; không chạy app tests, content validator hoặc nấu thử trong phiên này.

**Handoff:** T04 Research A | status `review` ở mức tài liệu; 3 blocked / 7 needs_review / QA HOLD 10/10 | owner Research A | `research/batch-a`, PR #7 | file duy nhất `docs/research/batch-A.md` | chứng cứ source register + direct/index outcomes, GitHub diff/CI chờ đối chiếu | blocker A03 suất/chính sách rượu; A04 lượng thiếu + phép đo gà; A08 gram/suất/yield; all media/SKU rights | tiếp theo QA rà delta, AGY chỉnh dữ liệu riêng, maintainer review; không tự merge, không publish.

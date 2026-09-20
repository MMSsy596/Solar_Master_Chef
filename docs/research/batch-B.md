# Solar Master Chef — Research B: món #11–20

**Cập nhật:** 21/09/2026. **Owner:** Research B. **Task:** T04, [draft PR #10](https://github.com/MMSsy596/Solar_Master_Chef/pull/10). **Trạng thái:** 10 hồ sơ researched; 9 `needs_review`, 1 `blocked` (#20); 0 `verified`, 0 published. Đây là tài liệu nghiên cứu, **không phải JSON đã chuẩn hóa, thực đơn được duyệt hoặc công thức sẵn sàng xuất bản**. Không có reviewer độc lập đã ký duyệt, không thử bếp. Dữ liệu kcal và quyền dùng lại ảnh/văn bản của cả 10 nguồn: `unknown`. Không tải/sử dụng ảnh nguồn; mọi đoạn hướng dẫn bên dưới diễn đạt độc lập. Ngày khảo cứu nguồn gốc: 20–21/09/2026, được phân biệt theo mức truy xuất bên dưới.

## Quy tắc đọc chứng cứ

- `DIRECT`: đã mở trực tiếp URL nguồn và đọc nội dung trả về bằng công cụ web; không chứng minh nguồn luôn trực tuyến, món an toàn, giấy phép sử dụng hoặc dữ kiện thực tế đúng. `INDEX`: URL trực tiếp lỗi ở lượt hậu kiểm nhưng tra cứu đúng URL cung cấp nội dung chi tiết. **#15, #16, #18 vẫn INDEX; không gọi trực tiếp đã xác minh.** Các ngày tác giả/biên tập lấy đúng mức chứng cứ ghi từng hồ sơ.
- Lượng nguồn là dữ kiện ở đúng dạng nguồn; không xem 500 g cá xương = 500 g phi lê; 500 g tôm chưa biết đầu/vỏ ≠ 500 g nõn; 500 g rau/bí trước sơ chế ≠ 500 g phần ăn được. Không đặt `edibleYield=1`, tỷ lệ hao hụt, gram/bó/củ/tép, đổi muỗng không rõ loại sang ml, đổi g↔ml thiếu density, thời gian và gia vị theo tỷ lệ tự động. `unknown` không phải zero, không sinh lượng mua từ thông tin thiếu.
- Tên ID bên dưới đối chiếu ứng viên của AGY ở [PR #5](https://github.com/MMSsy596/Solar_Master_Chef/pull/5) và [issue #3](https://github.com/MMSsy596/Solar_Master_Chef/issues/3), **chưa phải ID catalog**. Nhãn `unresolved` chỉ để ghi bất định, không tạo production ID. AGY là owner `content/` và JSON nguồn/nguyên liệu trong PR riêng; Research B chỉ được sửa tài liệu này.
- An toàn tham khảo [USDA FSIS — không rửa thịt/gà sống để tránh bắn nhiễm chéo](https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/washing-food-does-it-promote-food) và [FoodSafety.gov — nhiệt độ chín tối thiểu](https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures): gia cầm 74°C; thịt heo xay 71°C; thịt heo miếng thuộc nhóm áp dụng 63°C, nghỉ 3 phút; cá 63°C hoặc thịt đục dễ tách; tôm thịt trắng/ngọc đục; trứng nguyên quả chín cả lòng trắng và đỏ. Đây là **hướng dẫn Hoa Kỳ**, không phải luật Việt Nam đã xác minh hay thông số nấu riêng cho từng món. Ướp thịt/hải sản trong điều kiện lạnh; tách thực phẩm sống với đồ chín và rau ăn ngay; dùng nhiệt kế phù hợp, thời gian nguồn không đủ chứng minh nhiệt tâm. Thời hạn bảo quản riêng từng món chưa xác minh.
- Dị ứng: nhận diện trứng, cá, giáp xác và hàu theo thành phần *được nguồn gọi tên*, nhưng hạt nêm, nước mắm, dầu hào, tương ớt, các gia vị đóng gói phải kiểm **SKU/bao bì/thành phần của từng sản phẩm và từng dị nguyên**; không khẳng định an toàn hoặc không chứa khi thiếu nhãn. Khả năng nhiễm chéo bếp chưa đánh giá. Quyền ảnh/chữ không suy từ URL công khai, byline hoặc copyright chung; sử dụng lại tài sản cần người sở hữu/phạm vi quyền cụ thể.

## Tóm tắt nguồn và trạng thái

| # | Recipe ID | URL chính: mức truy xuất | Suất gốc | Trạng thái, điểm còn chặn |
|---:|---|---|---|---|
| 11 | `thit-kho-trung` | [Điện Máy Xanh](https://www.dienmayxanh.com/vao-bep/cach-lam-thit-kho-trung-khong-can-nuoc-dua-van-ngon-dam-da-10107): DIRECT | 4 | needs_review: cut heo, bảng/bước gia vị, nước/time |
| 12 | `ca-kho-to` | [Điện Máy Xanh](https://www.dienmayxanh.com/vao-bep/cach-nau-ca-kho-to-mien-tay-man-ngot-dam-da-ngon-chuan-bai-22786): DIRECT | 4 | needs_review: cá basa xương, giai đoạn cân, dừa/nước |
| 13 | `ga-rang-gung` | [VnExpress](https://vnexpress.net/doi-song-cooking-ga-rang-gung-mon-don-gian-nhung-hao-com-4298434.html): DIRECT | 4–5 | needs_review: gà xương, lệch hạt nêm/nước mắm |
| 14 | `thit-xao-sa` | [YummyDay](https://yummyday.vn/thit-lon-xao-sa-ot-457): DIRECT | 2 | needs_review: ba chỉ dải 300–400g, muỗng không cỡ |
| 15 | `canh-rau-ngot-thit` | [Kamereo](https://kamereo.vn/blog/vi/canh-rau-ngot-thit-bam/): INDEX | ~3 | needs_review: rau cân ở đâu, nêm quá nhiều, SKU |
| 16 | `canh-bi-do` | [Điện Máy Xanh](https://www.dienmayxanh.com/vao-bep/cach-nau-canh-bi-do-thit-bam-ngon-ngot-hap-dan-cho-bua-com-10185): INDEX | 4 | needs_review: chỉ cách 1, bí form, nêm ở hai bước |
| 17 | `canh-chua-ca` | [VnExpress](https://vnexpress.net/doi-song-cooking-canh-chua-ca-loc-4597804.html): DIRECT | 4–5 | needs_review: cá lóc xương, dọc mùng, nước/gia vị |
| 18 | `rau-muong-luoc` | [Kingfoodmart](https://kingfoodmart.com/bai-viet/cach-luoc-rau-muong-gion-ngon-khong-tham): INDEX | 5 | needs_review: 500g trước/sau nhặt, lượng nước |
| 19 | `cai-ngot-xao-toi` | [Điện Máy Xanh](https://www.dienmayxanh.com/vao-bep/cach-lam-cai-ngot-xao-toi-thom-ngon-dan-da-cho-bua-com-gia-08889): DIRECT | 2 | needs_review: chỉ cách 2, dầu và phần rau bị bỏ |
| 20 | `tom-rim` | [VnExpress](https://vnexpress.net/cach-lam-tom-rim-man-ngot-4400373.html): DIRECT | **unknown** | **blocked**: đầu/vỏ/stage, suất, yield, hành/tỏi, thời gian |

## #11 — `thit-kho-trung`: thịt kho trứng, KHÔNG nước dừa

**Nguồn:** Điện Máy Xanh URL bảng, nguồn bài/ảnh góp từ **Thanh Trinh** qua Facebook, biên tập **Đinh Thị Bích Thảo**, 19/05/2021; rights unknown, không lấy ảnh. **Suất:** 4. Nguồn tóm tắt sơ chế 20 phút, nấu 30 phút nhưng có ướp ≥30 phút và luộc trứng ~15 phút, tổng thời gian thực tế chưa chuẩn hóa. Nồi kho, nồi luộc, tô, thớt riêng; dung tích unknown.

**Nguyên liệu gốc:** thịt heo 500 g (gợi ý ba chỉ nhưng cut/mass trước-sau chưa chốt: `pork-belly-raw` chỉ khi xác nhận); 10 trứng gà nguyên quả (`egg-chicken-raw` input, luộc là output); 2 ớt, 1/2 trái chanh (loài chưa chốt), 1 nhánh hành lá, 1 củ hành tím, 1 tép tỏi; 1/2 tbsp nước mắm, 1 tbsp dầu. Bảng ghi đường, hạt nêm, muối, bột ngọt là “ít”; các bước ghi đường **3 tsp ướp + 2 tsp thắng màu**, bột ngọt 1 tsp và hạt nêm 3 tsp; muối unknown. Nước kho chỉ “ngập”, ml unknown. Tất cả gia vị ở mức review.

**Trình tự:** `11-P1` sơ chế/cắt heo với dụng cụ tách rau/chín; `11-P2` luộc trứng tới khi chín, bóc vỏ bằng dụng cụ sạch; `11-M1` ướp thịt ≥30 phút (giữ lạnh khi kéo dài); `11-C1` thắng màu và đảo thịt; `11-C2` cho trứng chín/nước đủ phủ, kho 15 phút rồi thêm nước mắm và kho thêm khoảng 15 phút theo nguồn; `11-S1` kiểm tra chín phù hợp, rắc hành sạch. Không dùng phút như bảo đảm chín. **Dị ứng:** trứng và cá qua nước mắm; hạt nêm cần nhãn đúng SKU. **Chưa rõ:** cut, cân trước/sau, nồng độ gia vị, nước và elapsed time. `needs_review`, kcal unknown.

## #12 — `ca-kho-to`: cá basa kho tộ

**Nguồn:** Điện Máy Xanh URL bảng, biên tập **Bùi Kim Tuyền**, ghi 09/05/2025; tác giả gốc chưa xác định; quyền chữ/ảnh unknown. **Suất:** 4, nguồn ghi nấu 1 giờ, ướp 15–20 phút, sơ chế chưa rõ. Dụng cụ chảo và nồi đất/nồi chịu nhiệt, tô và thớt riêng, kích thước unknown.

**Nguyên liệu:** cá basa **800 g có xương** (`fish-basa-bone-in-raw` chỉ là ID đề xuất; nguồn bỏ mang/nội tạng rồi cắt khúc ~1,5 cm nhưng không rõ cân trước/sau); hành lá 3 nhánh, hành tím 3 củ, tỏi 7 tép, ớt 5 quả. “Dừa nạo 1 trái (lấy nước dừa)”: loại đầu vào/thể tích nước unknown, tuyệt đối không đổi quả→ml. Nước màu 2 tsp, nước mắm 2 tbsp; muối 1 tsp, hạt nêm 1 tsp, đường 2 tsp, bột ngọt 1/2 tsp; hành tím/tỏi băm mỗi thứ 1/2 tbsp khi ướp và mỗi thứ 1/2 tbsp khi phi (không quy củ/tép→gram); dầu áp chảo khoảng 2,5 tbsp, tương ớt 1 tbsp; nước thêm nếu thiếu nước dừa, tiêu và nêm cuối unspecified.

**Trình tự:** `12-P1` làm cá khúc có xương, sơ chế rau thơm riêng; `12-M1` ướp 15–20 phút; `12-C1` phi hành/tỏi, áp sơ cá, chuyển cá/nước ướp qua nồi; `12-C2` thêm tương ớt và nước dừa đủ ngập (nếu cần bổ sung nước), kho tới khi giảm nước, thêm ớt và kho tiếp 20–25 phút nguồn; `12-S1` thêm hành/tiêu, đun lại 1–2 phút và kiểm tra cá chín. **Dị ứng:** cá, nước mắm, nhãn tương ớt/hạt nêm chưa có; xương hóc. Không gộp cá basa với cá tra hay cá lóc. **Blocker:** giai đoạn cân, lượng nước dừa, yield, mùi vị cần review. `needs_review`.

## #13 — `ga-rang-gung`: gà rang gừng

**Nguồn:** VnExpress URL bảng, **Bùi Thủy**, 01/04/2021; rights unknown, không tái dùng ảnh/bài. **Suất:** 4–5 (dải không tự chọn 4 hoặc 5), nguồn ghi 35 phút, ướp 8–10 phút. Chảo sâu, thớt thịt, tô, nhiệt kế.

**Nguyên liệu:** **nửa gà 800–900 g có xương** (`chicken-bone-in-cut-raw` đề xuất, không phải ức/phi lê); gừng băm 1 tbsp + gừng sợi 1 tbsp từ **cùng input `ginger-fresh`**, không tính mua gừng hai lần; hành tím băm 1 tbsp, muối 1 tsp, tiêu 1 tsp, dầu 2–3 tbsp; nước mắm 1,5–2 tbsp trong bảng nhưng bước dùng 1/2 + 1 = 1,5 tbsp; hạt nêm **bảng 1 tsp, các bước 1/2 tsp + 1 tsp = 1,5 tsp**, xung đột chưa giải. Ớt tùy chọn theo nguồn.

**Trình tự:** `13-P1` chặt/chia gà, thấm khô sạch; **không làm theo chỉ dẫn rửa gà sống của nguồn** vì nguy cơ bắn nhiễm; `13-M1` ướp theo dữ liệu nguồn 8–10 phút, giữ lạnh nếu lâu; `13-C1` phi gừng/hành, rang gà và đảo tới khi chín; `13-C2` thêm nước mắm/tiêu, chỉ chốt hạt nêm khi reviewer xử lý mâu thuẫn; `13-S1` kiểm tra phần thịt dày nhất đạt 74°C, tránh chạm xương bằng đầu nhiệt kế, dọn bằng dụng cụ sạch. **Dị ứng:** cá từ mắm; hạt nêm tùy SKU, không cấp allergy clearance. **Blocker:** bone-in yield, seasoning source conflict, số suất dải. `needs_review`.

## #14 — `thit-xao-sa`: ba chỉ xào sả ớt

**Nguồn:** YummyDay URL bảng, tác giả hiển thị **Nhã An**, trang mở trực tiếp hiển thị `19:59 09/05/2025` đầu và dòng “cập nhật” cuối; **`displayed_or_updated_date=2025-05-09`, `original_publication_date=unknown`**. Search listing `08/08/2026` cũ không chứng minh ngày đăng gốc. Rights unknown. **Suất:** 2, chuẩn bị 20 phút, nấu 30 phút theo nguồn, ướp 15–20 phút. Chảo capacity unknown.

**Nguyên liệu:** heo **ba chỉ 300–400 g** (`pork-belly-raw`, dải không phải đúng 350 g), 3–5 “củ” sả (`lemongrass-fresh`, portion sau bỏ lớp già unknown), 2 ớt sừng, 5 tép tỏi, 1–2 hành khô, 2–3 hành lá. Muối 1 “muỗng”, tiêu 1 “muỗng”, nước mắm 1 “muỗng” dạng nêm; dầu ăn 2 “muỗng”, dầu hào 1–1,5 “muỗng”. **Nguồn không ghi tsp/tbsp cho các muỗng này**: volume/gram unknown, không dùng máy scale hoặc mua chính xác. Khi ướp nguồn nói 1/2 muỗng muối, 1/2 muỗng tiêu.

**Trình tự:** `14-P1` thái thịt, bóc/tước và băm sả/ớt/hành/tỏi, dụng cụ sống riêng; `14-M1` ướp thịt cùng phần muối/tiêu, dầu hào và khoảng 2/3 sả/ớt trong 15–20 phút; `14-C1` phi hành tỏi và sả còn lại, cho thịt vào xào (nếu nhiều phải kiểm dung tích và mẻ); `14-C2` nêm cuối theo reviewer, nấu tới chín và thêm hành. Không rửa thịt sống dưới vòi theo hướng dẫn nguồn. **Dị ứng:** cá do nước mắm; hàu thuộc nhuyễn thể từ dầu hào, có thể thêm soy/wheat theo nhãn thực tế; chưa có SKU. **Case 800 g → 1 kg:** 1,25 chỉ là tỷ lệ khối lượng lý thuyết; không nhân muỗng mơ hồ, dầu, thời gian, chảo/số mẻ hoặc thay ba chỉ thành nạc vai. `needs_review`.

## #15 — `canh-rau-ngot-thit`: canh rau ngót thịt bằm, cách không xào

**Nguồn:** [Kamereo](https://kamereo.vn/blog/vi/canh-rau-ngot-thit-bam/), byline `phuongnga291103`, 05/02/2026 theo INDEX; **direct URL open lỗi**, đợt QA #18/#25 và hậu kiểm vẫn chưa xác minh trực tiếp. [VnExpress hai cách rau ngót](https://vnexpress.net/doi-song-cooking-hai-kieu-nau-canh-rau-ngot-4473606.html), Bùi Thủy 08/06/2022, chỉ để so sánh, **không pha lượng/bó hay thịt** từ nguồn khác. Rights cả hai unknown. **Suất:** khoảng 3. Thời gian ướp 15 phút, tổng nấu chưa đáng tin; nồi lớn hơn 1L nước và thực phẩm, thớt riêng.

**Nguyên liệu chỉ cách không xào:** rau ngót 200 g (`rau-ngot-fresh`, không rõ trước hay sau tuốt); heo bằm 150 g (`pork-minced-raw`, cut/fat unknown); 2 hành tím; nước **1 L**. Ướp: hạt nêm 1 tsp + MSG 1/2 tsp + muối 1/2 tsp. Khi nấu **nguồn cộng tiếp** hạt nêm 1 tbsp + MSG 1/2 tsp + muối 1/2 tsp; tiêu không lượng. Không trộn phương pháp/nêm của cách xào thịt thứ hai; lượng hạt nêm ở phương án chọn phải kiểm vị và nhãn, không coi là chuẩn an toàn/thích hợp.

**Trình tự:** `15-P1` tuốt/rửa rau trên bề mặt sạch, sơ chế thịt/hành riêng; `15-M1` ướp thịt với gia vị theo nguồn 15 phút; `15-C1` đun 1L nước, cho thịt vào đánh tơi, nấu thịt tới chín an toàn (US ground pork 71°C khi đo được); `15-C2` thêm rau và gia vị **chỉ sau khi reviewer quyết**, nấu tới chín. **Dị ứng:** hạt nêm SKU unknown, không gắn tags phủ định hay clearance; không dùng tuyên bố sức khỏe của bài blog làm chứng cứ dinh dưỡng/y tế. **Blocker:** cân rau trước/sau, lượng nêm tích lũy, tình trạng direct source/SKU, nhiệt meat thực tế. `needs_review`.

## #16 — `canh-bi-do`: canh bí đỏ thịt bằm, chỉ biến thể 1

**Nguồn:** [Điện Máy Xanh](https://www.dienmayxanh.com/vao-bep/cach-nau-canh-bi-do-thit-bam-ngon-ngot-hap-dan-cho-bua-com-10185) **INDEX chi tiết, direct URL open timeout**, metadata index ghi tác giả chia sẻ **Mỹ Thi Trần** qua Facebook, biên tập **Đinh Duy Tân**, cập nhật **28/09/2023**, ngày đăng gốc unknown. Quyền ảnh/chữ chưa xác nhận. **Suất:** 4; chuẩn bị 15 phút, nấu 15 phút theo bài, chưa đo tổng elapsed. Bài có cách 2 (300 g bí/100 g thịt) KHÁC: cấm trộn.

**Nguyên liệu của cách 1:** bí đỏ 500 g (liệt kê trước bước gọt, chưa chứng minh là mass purchased hay edible: `pumpkin-whole-raw` HOẶC `pumpkin-flesh-raw`, không tự chọn/yield); thịt heo bằm có mỡ 200 g (`pork-minced-raw` cần xác nhận cut/fat); hành lá 3 nhánh, cần tàu 1 nhánh; nước mắm 1 tbsp, dầu ăn 1 tbsp, nước **1 L**. Bảng ghi đường/hạt nêm/tiêu “ít”, nhưng bước xào dùng **đường 1 tbsp, hạt nêm 1 tbsp, tiêu 1 tsp** và bước nấu **thêm hạt nêm 1 tbsp**. Đó là ghi chép nguồn bất thường, KHÔNG khuyến nghị tự động dùng cả hai muỗng trước khi reviewer biên tập/thử món.

**Trình tự:** `16-P1` gọt bí, bỏ phần không ăn/cắt, cân lại nếu cần edible gram; sơ chế rau thơm riêng thịt sống; `16-C1` phi đầu hành, đảo thịt cùng gia vị được reviewer chấp thuận; `16-C2` thêm 1L nước và bí, nấu tới bí mềm theo thời gian bài ghi, đảm bảo thịt heo xay được nấu chín phù hợp; `16-S1` thêm hành/cần và nêm theo review. **Dị ứng:** nước mắm chứa cá, bột nêm theo SKU cần xác minh; không đặt `edibleYield=1` hay tự dùng cách 2. **Blocker:** source direct, pumpkin weight stage, pork form, seasoning conflict/nhãn. `needs_review`.

## #17 — `canh-chua-ca`: canh chua cá lóc Nam Bộ

**Nguồn:** VnExpress URL bảng, **Bùi Thủy**, 25/04/2023; không dùng lại ảnh/chữ chưa có quyền. **Suất:** 4–5; bài ghi 30 phút, ướp 10–15 phút, tổng phút mỗi bước khác unknown. Dụng cụ thớt cá, rổ rau, chảo/nồi và dụng cụ lọc me.

**Nguyên liệu:** **hai khúc cá lóc có xương 400 g** (`fish-snakehead-bone-in-raw`, stage cân unknown); cà chua 200 g, **dọc mùng/bạc hà cọng** 100 g (`taro-stalk-fresh`, không phải lá mint), đậu bắp 100 g, giá 100 g, me 1–2 quả, dứa 1/2 quả. Tỏi/ớt/hành phi, rau ngổ/rau om/ngò gai, nước mắm, muối, đường, hạt nêm, dầu, tiêu và nước nấu **không có lượng chuẩn**; không quy quả me→ml nước cốt hoặc nửa dứa→gram thịt dứa.

**Trình tự:** `17-P1` làm sạch cá và rau trên dụng cụ tách biệt, chuẩn bị dọc mùng (quy trình xử lý/định danh chính xác phải review), vắt/lọc nước me; `17-M1` ướp cá với gia vị nguồn 10–15 phút (lượng unknown); `17-C1` phi tỏi, áp sơ cá, không coi se mặt là đã chín; `17-C2` đun nước canh lượng chưa rõ, nấu cá chín và tạm vớt ra, thêm dứa/cà chua và nước me tăng dần; `17-C3` thêm dọc mùng/đậu bắp/giá, cho cá lại, thêm rau thơm/tỏi phi. **Dị ứng:** cá và mắm cá; xương hóc, nguy cơ nhiễm chéo; kiểm nhãn gia vị. Bạc hà là từ đa nghĩa, **không alias toàn cục** với mint leaf. `needs_review`.

## #18 — `rau-muong-luoc`: rau muống luộc

**Nguồn:** [Kingfoodmart](https://kingfoodmart.com/bai-viet/cach-luoc-rau-muong-gion-ngon-khong-tham) **INDEX chi tiết, direct URL open lỗi**, tác giả/ngày đăng chưa rõ; rights unknown. [VnExpress rau muống cuộn](https://vnexpress.net/doi-song-cooking-luoc-rau-muong-cuon-kieu-ha-noi-xua-4690738.html), **Bùi Thủy**, 19/12/2023, chỉ comparator, không suy bó→500g. **Suất:** 5; thời gian tóm tắt 25 phút, luộc 3–4 phút theo bài. Nồi nước thể tích unknown.

**Nguyên liệu:** rau muống **500 g trước khi bài hướng dẫn bỏ cọng**, stage cân chính xác và phần còn lại unknown (`water-spinach-fresh` ứng viên); hạt nêm **1 tbsp**, MSG **1 tsp**, nước “một nồi” không ml. Không tự quy nồng độ nước luộc/nêm hoặc g/bó. **Trình tự:** `18-P1` nhặt cọng già/hư, rửa nước sạch và cắt rau khoảng 7–10 cm; `18-C1` đun nồi nước đủ đựng rau, lượng chưa rõ; nguồn cho gia vị vào nước nhưng lượng nêm cần reviewer duyệt; `18-C2` luộc 3–4 phút nguồn hoặc tới rau chín thích hợp, vớt ra dụng cụ sạch. **Dị ứng:** hạt nêm SKU unknown. **Blocker:** direct URL, edible weight, water ml, độ nêm thực tế. `needs_review`.

## #19 — `cai-ngot-xao-toi`: cải ngọt xào tỏi

**Nguồn:** Điện Máy Xanh URL bảng, **chỉ biến thể số 2**, người chia sẻ **Cao Thanh Nhàn**, biên tập **Nguyễn Quốc Vũ**, cập nhật 11/06/2023; rights unknown, không dùng ảnh. Biến thể số 1 dùng 1kg rau và thành phần khác, tuyệt đối không ghép. **Suất:** 2; chuẩn bị 20 phút, nấu 15 phút tổng theo bài. Chảo diện tích/capacity unknown.

**Nguyên liệu cách 2:** cải ngọt 500g (`choy-sum-fresh`, không rõ cân trước/sau bỏ gốc), tỏi 5 tép (`garlic-fresh`, không đổi tép→g), dầu hào 1 tsp, muối 1/2 tsp, MSG 1/4 tsp, hạt nêm 1 tsp trong bước xào; dầu ăn “ít” và tiêu unspecified. **Trình tự:** `19-P1` bỏ gốc/lá hỏng, rửa/cắt cải, bóc tỏi; `19-C1` phi tỏi với dầu có lượng chưa rõ; `19-C2` xào cải và nêm sau khi reviewer rà nhãn, tới chín; không suy phút riêng từ tổng 15 phút. **Dị ứng:** dầu hào chứa hàu/nhuyễn thể; tùy SKU còn có đậu nành/lúa mì, hạt nêm chưa nhãn; không có clearance cho món. Chảo nhỏ có thể cần nhiều mẻ; không tăng thời gian theo tỷ lệ tự động. `needs_review`.

## #20 — `tom-rim`: tôm bạc rim mặn ngọt — BLOCKED

**Nguồn:** VnExpress URL bảng, bài độc giả **Thủy Tiên**, 08/12/2021, đã mở trực tiếp; bản quyền ảnh/chữ unknown, không tái dùng. **Số suất gốc `unknown`, tổng thời gian nấu/ướp `unknown`** — không tự chọn 2–4 người hay tạo Recipe JSON hợp lệ bằng dữ liệu giả.

**Nguyên liệu nguồn:** 500g **tôm bạc** (bài nói cắt đầu/đuôi nhưng không khẳng định bóc vỏ; thời điểm cân trước/sau chưa rõ; không gán AGY `shrimp-whole-shell-on-raw` hoặc `shrimp-peeled-raw`, yield unknown); hành tím, tỏi không nêu lượng; 1/2 trái “chanh” trong xốt (không tự chốt loài/juice ml). Ướp: muối 1 tsp, dầu ăn 2 tsp, tiêu 1/2 tsp. Xốt: nước mắm 4 tsp, đường 4 tsp, hạt nêm 1 tsp, nước ấm 4 tsp, nước chanh từ 1/2 trái không có ml. Phi hành/tỏi với **2 “muỗng” dầu không rõ tsp/tbsp**, khác dầu ướp đã có đơn vị.

**Trình tự:** `20-P1` sơ chế tôm trên bề mặt hải sản riêng, băm hành/tỏi; `20-M1` ướp tôm bằng lượng nêu nhưng không có phút; `20-SAUCE1` hòa xốt; `20-C1` phi hành/tỏi với dầu chưa có đơn vị chính xác, rim tôm với xốt tới chín, thời gian không rõ. Tham khảo FoodSafety.gov tôm chín khi phần thịt trắng/ngọc và đục; không dựng ngưỡng nhiệt riêng. **Dị ứng:** giáp xác do tôm; cá từ nước mắm; hạt nêm/SKU unknown; cross-contact bếp chưa biết.

**Thử tìm nguồn thay thế:** các bài tôm rim khác dùng tôm sú hoặc dạng bóc/vỏ, gia vị/số suất khác nhau, **không chứng minh cùng biến thể tôm bạc 500g của nguồn này**, không được lấy servings hoặc tỷ lệ bóc vỏ chắp vào đây. Chỉ gỡ blocker khi có nguồn *đúng biến thể* và đủ suất/form/weight-stage/yield đã rà, hoặc thử bếp có chứng từ khối lượng mua→sơ chế→ăn được, số suất, thời gian và reviewer. Hành/tỏi, loại muỗng và SKU cần được chuẩn hóa; không dùng `quantity=0` thay unknown. `blocked`.

## Đối chiếu contract v1 đã merge — quy tắc chuyển dữ liệu cho AGY

Đã đọc schema chính `schemas/contract.schema.json` từ `main` tại commit `ac4b99760ddc511005d4ca5a3adf989f83c86e46` (contract T02 đã merge trước đó). Trường số lượng JSON chỉ chấp nhận **số ≥0** + unit `g|kg|ml|l|piece|pack`; Recipe yêu cầu **`baseServings` nguyên dương**, các trường `prepMinutes`,`cookMinutes` số, mỗi ingredient line có lượng và ID resolve. Do đó #20 thiếu suất, các chỗ muỗng không rõ, nước ngập và rau/bí cân không rõ **KHÔNG ĐƯỢC ép vào JSON chính xác hoặc tự loại nguyên liệu bắt buộc chỉ để validator PASS**. Giữ hồ sơ Markdown và báo reviewer; nếu hợp đồng thiếu biểu diễn thiết yếu, maintainer xử lý ADR riêng, không sửa schema tại đây.

`Ingredient.edibleYield` hợp lệ `{kind:"unknown"}` khi không có chứng cứ đúng loài/part/form/fromWeightStage/toWeightStage/method; không dựng `known` hoặc tỷ lệ 1. `skuId` chỉ điền nếu xác định SKU thực. `allergenStatus="unknown"` khi chưa có nhãn/SKU đủ căn cứ; không điền `allergenClearance`, `allergenEvidence`, `reviewedBy`, `reviewedAt` hay khẳng định free-from nếu không có chứng cứ/reviewer thật. Gắn rủi ro theo thực phẩm có tên rõ chỉ là gợi ý QA, không chứng nhận allergy-safe. `purchaseGroupId` không được dùng để tự gộp nguyên liệu có form/cut hoặc quy cách khác. Không tạo `nutritionRef`, kcal/giá/yield giả. Nguồn công thức và an toàn là hai loại bằng chứng khác nhau.

**Đối chiếu candidate AGY:** #11 `egg-chicken-raw`, heo cut unresolved; #12 `fish-basa-bone-in-raw`; #13 `chicken-bone-in-cut-raw`, `ginger-fresh` cho cả băm và sợi; #14 `pork-belly-raw`, `lemongrass-fresh`; #15 `rau-ngot-fresh`, `pork-minced-raw`; #16 `pumpkin-whole-raw` HOẶC `pumpkin-flesh-raw`, heo bằm cần form mỡ/cut; #17 `fish-snakehead-bone-in-raw`, `taro-stalk-fresh`; #18 `water-spinach-fresh`; #19 `choy-sum-fresh`, `garlic-fresh`; #20 chưa thể gắn shrimp ID/form/SKU. `thịt lợn`/`thịt heo` chỉ alias khi cùng cut/form; cá lóc/cá quả phải chứng minh cùng loài, không alias basa/tra; `bạc hà` trong #17 là dọc mùng CỌNG, không alias mint toàn cục; rau bán theo bó, sả theo củ, tôm nguyên/vỏ/đầu, bí trước/sau gọt, cá xương/fillet và trứng sống/luộc không tự convert hoặc double purchase.

**Ma trận SKU và quyền:** #11 trứng/cá theo tên nguyên liệu; #12/#13/#14/#16/#17/#20 nước mắm cần xác nhận nhãn; #14/#19 dầu hào có hàu, soy/wheat tùy SKU; hạt nêm ở #11–13/#15/#16/#18–20 và tương ớt #12 chưa kiểm nhãn; không có SKU/chứng cứ theo từng dị nguyên/cross-contact nào được duyệt ở 10 món. Tất cả 10 nguồn ảnh/văn bản có rights reuse unknown; #11 nguồn chia sẻ Facebook, #16 bản INDEX ghi nguồn Facebook, #19 người dùng chia sẻ, #20 độc giả gửi bài nên càng phải xác định chủ thể quyền từng tài sản. Ảnh `none` toàn bộ, không copy nguyên văn.

**Cổng tiếp theo:** AGY xử lý chuẩn hóa ID/form/SKU/nguồn ở issue #3 và PR JSON riêng; QA/browser kiểm lại trực tiếp #15/#16/#18, reviewer cân thực tế yield, xét lượng nêm và an toàn, pháp lý/quyền từng tài sản; maintainer review draft #10. **Không tạo JSON trong task Research B; PR #10 tiếp tục draft, HOLD 10/10, `verified=0`.**
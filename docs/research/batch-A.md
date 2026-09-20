# Solar Master Chef — nghiên cứu Batch A (#1–10)

**Cập nhật / ngày truy cập:** 2026-09-20. **Phạm vi:** đúng 10 món đầu tiên của `docs/planning/09_RECIPE_BACKLOG.md`. **Trạng thái:** bản nháp nghiên cứu, `researched=10/10`, `blocked=3` (#3, #4, #8), `verified=0`, `published=0`; PR nháp #7: https://github.com/MMSsy596/Solar_Master_Chef/pull/7. Chỉ nghiên cứu; không sửa `content/`, schema, code, task board hay batch B/C. `extracted` nghĩa là trích được hồ sơ nguồn, KHÔNG có nghĩa đã chuẩn hóa/duyệt. Dữ liệu nguồn và hướng dẫn biên tập độc lập được phân biệt rõ. Không tự đổi quả/củ/chén/muỗng/gói thành gam, đổi g↔ml, đoán kcal/giá/yield, hoặc coi số món bằng số suất.

## Trạng thái đúng 10 món

| # | recipe_id | Tên món | Research status | Blocker hoặc lưu ý bắt buộc |
|---:|---|---|---|---|
| 1 | `trung-luoc` | Trứng luộc | extracted / needs_review | Muối bảng khác bước; chốt mức chín an toàn |
| 2 | `banh-mi-op-la` | Bánh mì trứng ốp la | extracted / needs_review | Bước có cà rốt nhưng bảng thiếu lượng; trứng lòng đào |
| 3 | `chao-thit-bam` | Cháo thịt bằm | **blocked / needs_review** | Đã tìm công thức không trứng và định lượng g/ml, nhưng nguồn không ghi số suất; biến thể khác có trứng sống; phải chốt suất/biến thể và kiểm tra rượu nấu ăn |
| 4 | `chao-ga` | Cháo gà | **blocked / needs_review** | Đã tìm nguồn đúng món ức gà/gạo nhưng công đoạn chỉ nấu gà thêm ~2 phút, không chứng minh đạt 74°C; bột ngô/dầu/nước thiếu ở bảng |
| 5 | `mi-xao-rau` | Mì xào rau | extracted / needs_review | Trang trực tiếp lỗi lúc mở, đối chiếu được qua kết quả tìm kiếm; gói mì không rõ g/nhãn |
| 6 | `com-rang-trung` | Cơm rang trứng | extracted / needs_review | Cơm nguội thiếu lịch sử bảo quản; không suy g/chén |
| 7 | `xoi-dau-xanh` | Xôi đậu xanh | extracted / needs_review | Đã có 2 nguồn đúng biến thể; tỷ lệ đậu 150 g vs 200 g/500 g nếp, không trộn công thức |
| 8 | `khoai-lang-hap` | Khoai lang hấp | **blocked / needs_review** | Đã có nguồn độc lập 5 suất nhưng chỉ ghi “vài củ”; thiếu g mua/khẩu phần và edible yield |
| 9 | `trung-chien-ca-chua` | Trứng chiên cà chua | extracted / needs_review | Trang trực tiếp lỗi lúc mở, bản tìm kiếm mô tả đủ; trứng gà HOẶC vịt, gia vị hỗn hợp |
| 10 | `dau-phu-sot-ca` | Đậu phụ sốt cà chua | extracted / needs_review | Đậu chiên sẵn khác đậu trắng; bột ngọt 2 tsp bảng vs 1/2 tsp bước |

## Hồ sơ từng món: nguồn, định lượng gốc, thiết bị, cách làm độc lập và thiếu dữ liệu

### 1. `trung-luoc` — Trứng luộc
- **Nguồn [A01-1], mở trực tiếp:** Điện máy XANH, “Cách luộc trứng gà ngon đúng thời gian và nhiệt độ dễ bóc vỏ”, biên tập Nguyễn Cao Kiều Mi, đăng 10/12/2025, truy cập 20/09/2026: https://www.dienmayxanh.com/vao-bep/cach-luoc-trung-ga-ngon-dung-thoi-gian-va-nhiet-do-de-boc-vo-23630.
- **Gốc:** 10 trứng gà, 1 quả chanh, 1 muỗng canh muối cho **10 quả trứng** (không phải 10 người). Bước lại nói 1 muỗng cà phê muối, chưa chọn một con số. Tiêu đề đầu bài: chuẩn bị 5 phút, chế biến 10 phút; không tự khẳng định thời gian chín áp dụng mọi cỡ.
- **Thiết bị / phác thảo độc lập:** nồi sâu, bếp, dụng cụ vớt; rửa tay, kiểm tra vỏ, đặt trứng nguyên vỏ trong nước, đun rồi duy trì đến độ chín xác định, vớt và làm nguội phù hợp. Đối tượng cần trứng chín kỹ: dùng hướng dẫn lòng đỏ và lòng trắng đông đặc theo [SAFE-1], không coi trứng lòng đào an toàn mặc định.
- **Ingredient candidate / cảnh báo:** `egg-chicken-raw` → sản phẩm chín `egg-chicken-boiled`; “chanh” chưa xác định lime/lemon; muối còn mâu thuẫn. Dị ứng: trứng. Thiếu: cỡ trứng, lượng chanh và muối được reviewer phê duyệt, quy trình kiểm soát nhiệt, gram ăn được, ảnh có phép.

### 2. `banh-mi-op-la` — Bánh mì trứng ốp la
- **Nguồn [A02-1], mở trực tiếp:** Điện máy XANH, “Cách làm bánh mì trứng ốp la ngon ăn sáng kiểu mới đầy đủ dinh dưỡng”, biên tập Nguyễn Cao Kiều Mi, đăng 17/11/2025, truy cập 20/09/2026: https://www.dienmayxanh.com/vao-bep/cach-lam-banh-mi-trung-op-la-ngon-an-sang-kieu-moi-day-du-23491.
- **Gốc 2 người:** 5 trứng, 2 ổ bánh mì, 1 quả cà chua, 1 củ khoai tây, 2 củ hành, 3 tép tỏi, ít hành/ngò, nước tương/dầu hào/dầu và gia vị “ít”. Cà rốt xuất hiện ở bước nhưng không định lượng trong bảng.
- **Thiết bị / phác thảo:** chảo, dao/thớt, tô; sơ chế rau củ, xào đến mềm, cho trứng vào chảo làm chín đến mức được reviewer chấp thuận, ăn với bánh mì. Nguồn gợi ý ốp lòng đào 2–3 phút: cảnh báo, không sao chép mốc này thành cam kết an toàn.
- **ID / dị ứng / thiếu:** `egg-chicken-raw`, `bread-wheat-baguette` (chờ xác nhận loại ổ/nhãn), `tomato-fresh-raw`, khoai tây, hành củ cần phân loại, tỏi, cà rốt (quantity=unknown), dầu, nước tương, dầu hào. Trứng, lúa mì, đậu nành, nhuyễn thể từ hàu; kiểm tra nhãn. Thiếu lượng cà rốt, gia vị, thời gian làm chín và phân loại hành.

### 3. `chao-thit-bam` — Cháo thịt bằm [BLOCKED]
- **Nguồn chính [A03-1], mở trực tiếp:** FPT Shop, “Gợi ý cách nấu cháo thịt bằm ngon miệng, dễ tiêu hóa và tốt cho sức khỏe cả nhà”, trang hiển thị “1 năm trước”, không có tác giả/ngày tuyệt đối xác nhận, truy cập 20/09/2026: https://fptshop.com.vn/tin-tuc/dien-may/chao-thit-bam-175432. Đây là cháo thịt heo không trứng, nhưng **không ghi số khẩu phần**.
- **Định lượng gốc của [A03-1] (mẻ, suất=unknown):** thịt heo bằm 150 g, gạo tẻ 100 g, nước 500 ml (có thể thêm), nước tương nhạt 15 ml, rượu nấu ăn 15 ml, dầu mè 7 ml, dầu ăn 30 ml, hành tây 1/2 củ, tiêu trắng 1 nhúm, muối ít, hành lá/ngò ít. Bước ghi hành tây 50 g dù bảng nói 1/2 củ: lưu cả hai nhưng **không xem là phép chuyển đổi**. Bài nói dưới một giờ, nhưng không có giờ thử bếp cho mẻ xuất bản.
- **Đối chiếu [A03-2], mở trực tiếp:** Tiki Blog, “7 cách nấu cháo thịt bằm…”, tác giả trên giao diện không xác định, đăng 04/05/2023, https://tiki.vn/blog/cach-nau-chao-thit-bam/; chọn biến thể đầu không trứng: gạo 1 bát, thịt 100 g, cà rốt 1 củ, dầu 3–4 muỗng canh, không thấy số suất. Đây là biến thể **có cà rốt**, không tự lấy lượng của nó thay [A03-1]. Nguồn cũ [A03-3]: https://www.dienmayxanh.com/vao-bep/cach-nau-chao-thit-bam-trung-ga-don-gian-thom-ngon-ho-tro-12649, Phan Thanh Trầm, 27/08/2021, **biến thể có trứng**, chỉ để so sánh, không chuyển trứng sống vào món mục tiêu.
- **Thiết bị / hướng dẫn biên tập chưa thử bếp:** nồi, chảo hoặc nồi đáy dày, dao/thớt tách sống/chín, nhiệt kế; phi hành, đảo tơi thịt bằm, cho gạo và nước, nấu đến gạo mềm và thịt đạt nhiệt độ tâm phù hợp [SAFE-1], nêm sau cùng. Không dùng màu thịt hay thời gian xào 3–4 phút làm bằng chứng chín an toàn.
- **IDs/dị ứng:** `pork-minced-raw`, `rice-regular-dry`, `water-potable`, `tomato-fresh-raw` **không có ở nguồn chính**, không đưa vào; dầu mè, nước tương (đậu nành/lúa mì tùy nhãn), rượu nấu ăn (cần chính sách công thức có cồn), hành tây. Chặn: reviewer chọn biến thể, xác nhận số suất, thành phần rượu/đối tượng sử dụng, chốt 1/2 củ vs 50 g và thử bếp. Không ghép định lượng qua nguồn.

### 4. `chao-ga` — Cháo gà [BLOCKED AN TOÀN]
- **Nguồn chính [A04-1], mở trực tiếp:** Điện máy XANH, “Cách nấu cháo gà bằng nồi cơm điện thơm ngon đơn giản”, biên tập Đoàn Huỳnh Bảo Duy, cập nhật 23/05/2023, truy cập 20/09/2026: https://www.dienmayxanh.com/vao-bep/cach-nau-chao-ga-bang-noi-com-dien-00489.
- **Gốc 2 người:** gạo 100 g (bài không nêu rõ tẻ/nếp; cần xác nhận), ức gà 50 g, nấm hương khô 5 g, xà lách 3 lá, gừng 3 lát, gia vị hỗn hợp 10 g (muối/đường/hạt nêm). Đầu bài chuẩn bị 1 giờ 20 phút, chế biến 30 phút. **Bước có bột ngô, dầu ăn và nước nhưng bảng KHÔNG định lượng.** Bài hướng dẫn thả thịt gà đã ướp vào cháo và nấu nấm thêm 2 phút, không ghi đo nhiệt tâm hay xác nhận gà đạt 74°C.
- **Đối chiếu [A04-2], mở trực tiếp qua tham khảo ban đầu:** Điện máy XANH, cháo gà nguyên con kèm gỏi, https://www.dienmayxanh.com/vao-bep/cach-nau-chao-ga-nguyen-con-ngot-mem-thit-khong-bi-bo-chao-23568; 4–6 người, gà ~2 kg, 1/2 chén gạo, rau/gỏi. **Không chuyển khẩu phần, thời gian, yield hoặc khối lượng từ biến thể gà nguyên con sang [A04-1].**
- **Thiết bị / phác thảo có điều kiện:** nồi cơm điện, vá, dao/thớt tách thực phẩm sống, nhiệt kế; ngâm gạo theo nguồn 30–40 phút, nấu cháo mềm; thái ức gà bằng dụng cụ riêng, nấu gà đến **74°C đo tại tâm miếng** [SAFE-1], chỉ sau đó thêm rau/nấm đã xử lý và nêm. Không áp dụng máy móc 2 phút hoặc khuyến nghị rửa gà sống do nguy cơ nhiễm chéo.
- **IDs/dị ứng/thiếu:** `chicken-meat-raw` (cần ID ức gà nếu catalog yêu cầu cut), `rice-regular-dry` **chỉ là ứng viên chờ xác nhận loại gạo**, nấm hương khô, xà lách, gừng, nước, gia vị hỗn hợp. Nhãn hạt nêm cần kiểm tra. Chặn: kiểm chứng phương pháp và nhiệt độ, định lượng nước/bột ngô/dầu, lựa chọn có hay không các phụ liệu; thử bếp. Không tự thêm `chicken-shredded-cooked` như nguyên liệu mua nếu tự chế biến.

### 5. `mi-xao-rau` — Mì xào rau
- **Nguồn [A05-1], chỉ đọc được kết quả tìm kiếm đầy đủ phần biến thể 1; mở trực tiếp trả lỗi nội bộ:** Điện máy XANH, “3 cách làm mì xào rau cải thanh đạm ngon ngọt đơn giản đổi vị cho bữa ăn”, ngày biên tập chưa tái xác minh, truy cập kết quả tìm kiếm 20/09/2026: https://www.dienmayxanh.com/vao-bep/2-cach-lam-mi-xao-rau-cai-thanh-dam-ngon-ngot-don-gian-doi-vi-08327. **Không gọi là đã đọc toàn trang.**
- **Gốc 2 người theo excerpt:** mì tôm 2 gói, cải bẹ xanh 400 g, hành tím 4 củ, dầu hào 1 muỗng canh, dầu ăn 2 muỗng canh, muối/hạt nêm/tiêu ít. Chuẩn bị 15 phút, chế biến 20 phút. Trong đoạn bước có hạt nêm 1 muỗng cà phê và tiêu 1/2 muỗng cà phê nhưng bảng tổng ghi ít: chưa chuẩn hóa; có gợi ý trang trí bằng trứng ốp la nhưng **không thuộc nguyên liệu bắt buộc**.
- **Thiết bị / phác thảo:** nồi/âu ngâm mì, rổ, chảo, dao/thớt rau; sơ chế cải, làm mềm mì theo loại gói phù hợp, phi hành, đảo cải–mì với dầu hào tới khi chín, nêm và dùng ngay. Không suy 2 gói bằng trọng lượng cố định.
- **IDs/dị ứng:** `mi-an-lien-goi` ứng viên chưa có trong AGY, rau cải bẹ xanh riêng `choy-sum-fresh` (cải ngọt) **không phải alias**, hành tím, dầu hào, dầu ăn. Lúa mì, nhuyễn thể từ dầu hào, gia vị theo nhãn. Chặn dữ liệu mua: g/gói và nhãn thực tế; nguồn đầy đủ cần mở lại trước reviewer.

### 6. `com-rang-trung` — Cơm rang trứng
- **Nguồn [A06-1], mở trực tiếp:** Điện máy XANH, “Cách làm cơm chiên trứng cực ngon đơn giản tại nhà”, biên tập Đoàn Huỳnh Bảo Duy, đăng 03/05/2021, truy cập 20/09/2026: https://www.dienmayxanh.com/vao-bep/com-chien-trung-cuc-ngon-cho-mua-mua-00365.
- **Gốc 3 người:** cơm nguội 3 chén ăn cơm, trứng gà 2 quả, hành lá 1 nhánh, hành tím 1 củ, nước mắm 1 muỗng canh, dầu ăn 2 muỗng canh, hạt nêm và tiêu ít. Chuẩn bị 10 phút, chế biến 15 phút.
- **Thiết bị / phác thảo:** chảo, tô, dao/thớt; kiểm tra lịch sử làm lạnh cơm, phi hành, đảo cơm nóng đều, thêm và nấu chín trứng rồi nêm. Quy trình biên tập chưa thử bếp; không cứu cơm để ngoài quá lâu bằng rang lại.
- **ID/dị ứng:** `rice-cooked` khác `rice-regular-dry`, `egg-chicken-raw`, hành tím/lá, nước mắm (cá), dầu ăn. Chặn allocation: cơm bảo quản không rõ trạng thái ⇒ `unknown/unsafe`, không tự trừ tồn; gram/chén unknown; kiểm tra an toàn trứng [SAFE-1] và cơm còn thừa [SAFE-2].

### 7. `xoi-dau-xanh` — Xôi đậu xanh
- **Nguồn chính [A07-1], mở trực tiếp:** Điện máy XANH, “Cách đồ xôi hoa cau (xôi đỗ xanh) dẻo ngon chỉ 3 nguyên liệu với nồi hấp”, biên tập Bùi Kim Tuyền, đăng 08/04/2025, truy cập 20/09/2026: https://www.dienmayxanh.com/vao-bep/cach-do-xoi-hoa-cau-xoi-do-xanh-deo-ngon-chi-3-nguyen-lieu-22704.
- **Gốc 3–4 người:** nếp 500 g, đỗ xanh 150 g, muối 1 thìa cà phê; ngâm riêng 6 giờ, hấp lần đầu 30 phút, để nguội khoảng 40 phút và hấp lại 20 phút. Đầu bài ghi chuẩn bị 6 giờ, chế biến 1 giờ 30 phút; không thay bằng “hấp 30 phút” của nguồn khác. Bài cho phép đậu nguyên hạt đãi vỏ hoặc đậu tách vỏ; phải chọn trạng thái đầu vào.
- **Đối chiếu [A07-2], mở trực tiếp:** Điện máy Chợ Lớn, “5 cách nấu xôi đậu xanh bằng chõ thơm ngon dẻo bùi tại nhà”, mục 2 xôi truyền thống, ngày/tác giả chưa xác nhận, truy cập 20/09/2026: https://dienmaycholon.com/mon-ngon/cach-nau-xoi-dau-xanh-bang-cho. **Gốc 4–5 người:** nếp 500 g, đậu xanh cà vỏ 200 g, muối 1/2 thìa cà phê, dầu hoặc mỡ gà 2 thìa canh, nước đủ dùng. Gạo ngâm 6–8 giờ, đậu 3–4 giờ, hấp ~30 phút, thêm dầu rồi hấp 5–10 phút. Hai phương pháp và tỷ lệ KHÁC NHAU: không lấy 150 g đậu của [A07-1] rồi thời gian/hương liệu của [A07-2] mà ghi một nguồn.
- **Thiết bị / phác thảo bám riêng [A07-1]:** xửng và nồi nước, rổ, tô, vải hấp sạch; ngâm nếp và đậu đủ thời gian, để ráo, trộn muối, hấp qua hơi nước và xới/đảo, để nguội theo quy trình nguồn rồi hấp lại đến chín đều. Chưa thử bếp; cần hướng dẫn bảo quản an toàn nếu chia làm hai buổi.
- **ID/dị ứng:** `rice-glutinous-dry`, `mung-bean-split-dry` khi dùng đậu đã cà, muối; không tự thêm dừa, lạc, mè từ biến thể BlueStone; nguồn [A07-2] có dầu/mỡ gà nên không tự gắn nhãn chay nếu chọn phương án đó. Thiếu: chọn chính thức một phiên bản, hướng dẫn bảo quản giữa hai lượt hấp và suất ăn tính g.

### 8. `khoai-lang-hap` — Khoai lang hấp [BLOCKED ĐỊNH LƯỢNG]
- **Nguồn trực tiếp [A08-1]:** Cookpad, “Khoai Lang Hấp”, tác giả Kim Ngân, đăng 17/03/2019, **5 phần ăn, khoai “vài củ”, nước, 50–60 phút**, truy cập 20/09/2026 (đọc được nội dung qua kết quả tìm kiếm, trang chi tiết chưa mở xác minh độc lập): https://cookpad.com/vn/cong-thuc/7594007. Đây là món khoai hấp độc lập, nhưng **không có gam hoặc số củ cụ thể**.
- **Nguồn kỹ thuật [A08-2], mở trực tiếp:** Điện máy XANH, “Bỏ túi các mẹo hấp khoai lang ngon, ngọt và vẫn giữ được chất dinh dưỡng”, biên tập Nguyễn Thị Bích Phượng, đăng 24/06/2021, truy cập 20/09/2026: https://www.dienmayxanh.com/vao-bep/bo-tui-cac-meo-hap-khoai-lang-ngon-ngot-va-van-giu-duoc-chat-11124. Không cung cấp trọng lượng/khẩu phần đầy đủ cho món độc lập. **Nguồn đối chiếu [A08-3]:** VnExpress Cooking, “Ba điều cần nhớ khi hấp khoai lang”, tác giả Bảo Nhiên, thời gian 15–20 phút được nêu theo cách làm của bài, truy cập 20/09/2026: https://vnexpress.net/doi-song-cooking-ba-dieu-can-nho-khi-hap-khoai-lang-4681259.html. Chênh 15–20 với 50–60 phút do kỹ thuật/cỡ chưa chuẩn hóa; không kết hợp.
- **Thiết bị / phác thảo:** xửng hấp, nồi, bếp, dụng cụ rửa củ; chà rửa hết đất, bỏ phần hỏng, đặt củ trên xửng khi nước đã sôi, hấp và kiểm tra bằng dụng cụ xuyên tâm cho đến khi mềm; lấy ra và để giảm nóng trước khi ăn. Không khẳng định vitamin/năng lượng hoặc nhiệt độ lõi khi không đo.
- **ID:** `sweet-potato-raw` → `sweet-potato-steamed` sản phẩm; nước hấp là resource, không coi nước đã bốc hơi là nguyên liệu ăn. Chặn: định lượng mua có vỏ, edible yield, thời gian theo kích thước, cân thực tế/recipe thử bếp và suất theo gram. Không lấy 500 g/4 người từ công thức **khoai sấy** hoặc giá trị kcal của món khác.

### 9. `trung-chien-ca-chua` — Trứng chiên cà chua
- **Nguồn [A09-1], phần công thức 1 trong kết quả tìm kiếm; mở trực tiếp lỗi nội bộ:** Điện máy XANH, “3 cách làm trứng chiên cà chua, kim chi và rau củ cực ngon đơn giản”, biên tập Nguyễn Ngọc Phương Trinh, cập nhật 14/05/2024 (hiển thị ở kết quả tìm kiếm), truy cập 20/09/2026: https://www.dienmayxanh.com/vao-bep/3-cach-lam-trung-chien-ca-chua-kim-chi-va-rau-cu-cuc-ngon-don-04218. Không nhận đã đọc toàn trang trực tiếp.
- **Gốc 3 người, chỉ công thức cà chua:** cà chua 200 g (100 g lớn, 100 g bi), 1 củ hành tây, 4 quả trứng **gà HOẶC vịt**, hành tím 10 g, hành/ngò 20 g, nước 50 ml, dầu ăn 10 ml, dầu điều 10 ml, gia vị hỗn hợp 10 g (nước mắm/đường/hạt nêm/tiêu/tương ớt). Chuẩn bị 10 phút, chế biến 15 phút; trong nguồn trứng có lúc bề mặt còn ướt trước giai đoạn sốt, chỉ được hoàn thành khi chín theo [SAFE-1].
- **Thiết bị / phác thảo:** chảo, tô, dao/thớt; sơ chế cà và hành, đánh trứng với gia vị đã chọn; chiên sơ rồi cho vào sốt cà đã nấu, tiếp tục nấu đến mức an toàn và ăn nóng. Chưa thử bếp.
- **IDs/dị ứng/thiếu:** `tomato-fresh-raw`, `egg-chicken-raw` **hoặc ID trứng vịt riêng cần AGY bổ sung**; dầu điều, hành, dầu ăn. Trứng; cá từ nước mắm, nhãn hạt nêm/tương ớt. Thiếu: chọn loại trứng, tách 10 g gia vị, định lượng hành tây (piece→g unknown), chứng thực trực tiếp URL.

### 10. `dau-phu-sot-ca` — Đậu phụ sốt cà chua
- **Nguồn [A10-1], mở trực tiếp:** Điện máy XANH, “2 cách làm đậu hũ sốt cà chua chay đơn giản dễ làm cho bữa cơm thanh đạm”, biên tập Lê Nguyễn Ngọc Lam, cập nhật 30/10/2023, truy cập 20/09/2026: https://www.dienmayxanh.com/vao-bep/cach-lam-dau-hu-sot-ca-chua-chay-don-gian-de-lam-cho-bua-com-10227; chỉ dùng biến thể 1.
- **Gốc 2–3 người:** đậu hũ **chiên sẵn** 3 miếng, cà chua 2 quả, dầu ăn 2 muỗng canh, hạt nêm chay 2 muỗng cà phê, bột ngọt 2 muỗng cà phê trong bảng, muối 1 muỗng cà phê; bước chỉ dùng **1/2 muỗng cà phê bột ngọt**. Chuẩn bị 20 phút, chế biến 15 phút. Không âm thầm chọn một trị số.
- **Thiết bị / phác thảo:** chảo, dao/thớt; cắt đậu chiên, cắt cà chua; xào cà cho thành sốt, thêm đậu, đảo nhẹ, nêm theo công thức sau khi reviewer giải quyết mâu thuẫn rồi làm nóng đều.
- **ID/dị ứng/thiếu:** `tofu-fried` KHÁC `tofu-plain`, `tomato-fresh-raw`, dầu, hạt nêm chay, bột ngọt, muối; dị ứng đậu nành, kiểm tra hạt nêm và dầu theo nhãn. Thiếu gam/miếng, gam/quả, mức bột ngọt cuối cùng và giấy phép ảnh.

## Source register / provenance

| ID | URL | Vai trò / mức truy cập 20/09/2026 | Tác giả-ngày |
|---|---|---|---|
| A01-1 | https://www.dienmayxanh.com/vao-bep/cach-luoc-trung-ga-ngon-dung-thoi-gian-va-nhiet-do-de-boc-vo-23630 | Chính; mở trực tiếp | Nguyễn Cao Kiều Mi; 10/12/2025 |
| A02-1 | https://www.dienmayxanh.com/vao-bep/cach-lam-banh-mi-trung-op-la-ngon-an-sang-kieu-moi-day-du-23491 | Chính; mở trực tiếp | Nguyễn Cao Kiều Mi; 17/11/2025 |
| A03-1 | https://fptshop.com.vn/tin-tuc/dien-may/chao-thit-bam-175432 | Chính không trứng; mở trực tiếp | Chưa thấy tác giả/ngày tuyệt đối |
| A03-2 | https://tiki.vn/blog/cach-nau-chao-thit-bam/ | So sánh biến thể cà rốt; mở trực tiếp | Tác giả chưa xác định; 04/05/2023 |
| A03-3 | https://www.dienmayxanh.com/vao-bep/cach-nau-chao-thit-bam-trung-ga-don-gian-thom-ngon-ho-tro-12649 | Chỉ đối chiếu biến thể trứng; mở trực tiếp | Phan Thanh Trầm; 27/08/2021 |
| A04-1 | https://www.dienmayxanh.com/vao-bep/cach-nau-chao-ga-bang-noi-com-dien-00489 | Chính ức gà; mở trực tiếp, có lỗi an toàn | Đoàn Huỳnh Bảo Duy; 23/05/2023 |
| A04-2 | https://www.dienmayxanh.com/vao-bep/cach-nau-chao-ga-nguyen-con-ngot-mem-thit-khong-bi-bo-chao-23568 | So sánh biến thể nguyên con + gỏi; cần rà lại trang đầy đủ | Chưa xác định |
| A05-1 | https://www.dienmayxanh.com/vao-bep/2-cach-lam-mi-xao-rau-cai-thanh-dam-ngon-ngot-don-gian-doi-vi-08327 | Kết quả tìm kiếm (có nguyên liệu/bước); mở trực tiếp lỗi, chưa đọc toàn trang | Chưa tái xác minh |
| A06-1 | https://www.dienmayxanh.com/vao-bep/com-chien-trung-cuc-ngon-cho-mua-mua-00365 | Chính; mở trực tiếp | Đoàn Huỳnh Bảo Duy; 03/05/2021 |
| A07-1 | https://www.dienmayxanh.com/vao-bep/cach-do-xoi-hoa-cau-xoi-do-xanh-deo-ngon-chi-3-nguyen-lieu-22704 | Chính, 3 nguyên liệu; mở trực tiếp | Bùi Kim Tuyền; 08/04/2025 |
| A07-2 | https://dienmaycholon.com/mon-ngon/cach-nau-xoi-dau-xanh-bang-cho | So sánh tỷ lệ/thời gian; mở trực tiếp | Chưa xác định |
| A08-1 | https://cookpad.com/vn/cong-thuc/7594007 | Đúng món; nội dung ở kết quả tìm kiếm, trang trực tiếp chưa xác nhận | Kim Ngân; 17/03/2019 |
| A08-2 | https://www.dienmayxanh.com/vao-bep/bo-tui-cac-meo-hap-khoai-lang-ngon-ngot-va-van-giu-duoc-chat-11124 | Kỹ thuật hấp; mở trực tiếp | Nguyễn Thị Bích Phượng; 24/06/2021 |
| A08-3 | https://vnexpress.net/doi-song-cooking-ba-dieu-can-nho-khi-hap-khoai-lang-4681259.html | Đối chiếu kỹ thuật, chưa xác nhận khẩu phần | Bảo Nhiên; ngày chưa xác định |
| A09-1 | https://www.dienmayxanh.com/vao-bep/3-cach-lam-trung-chien-ca-chua-kim-chi-va-rau-cu-cuc-ngon-don-04218 | Kết quả tìm kiếm (đủ phần 1); mở trực tiếp lỗi | Nguyễn Ngọc Phương Trinh; 14/05/2024 theo excerpt |
| A10-1 | https://www.dienmayxanh.com/vao-bep/cach-lam-dau-hu-sot-ca-chua-chay-don-gian-de-lam-cho-bua-com-10227 | Chính; mở trực tiếp | Lê Nguyễn Ngọc Lam; 30/10/2023 |

**Kiểm tra link:** 16 URL công thức/kỹ thuật đã được tra cứu; 11 URL mở trực tiếp thành công, A04-2 cần kiểm tra lại, A05-1/A09-1/A08-1 chỉ có nội dung tra cứu hoặc mở lỗi. Các link được ghi để tái kiểm, không cam kết HTTP 200 liên tục. **Quyền:** không nguồn nào đã xuất trình licence/giấy phép tái sử dụng ảnh hoặc bản gốc văn bản; `imageRights=unknown`, `image=null`, `copiedText=false`, `publicationRights=needs_review`. Các bước nêu trong hồ sơ là cách diễn đạt độc lập, chưa thử bếp. Không gán ngày/tác giả khi không có bằng chứng.

## Nguồn an toàn độc lập (không phải công thức)

- **[SAFE-1]** FoodSafety.gov, “Cook to a Safe Minimum Internal Temperature”, truy cập 20/09/2026: https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures. Với nhiệt kế thực phẩm: gia cầm mọi phần 165°F/74°C, thịt heo xay 160°F/71°C, món trứng hỗn hợp 160°F/71°C; trứng nguyên quả nấu đến lòng đỏ **và** lòng trắng đông đặc; đồ ăn thừa hâm lại 165°F/74°C. Không suy nhiệt độ tâm từ “nấu 2 phút”, màu hoặc nhiệt độ nồi. Đây là hướng dẫn Hoa Kỳ, không khẳng định thay thế quy định Việt Nam.
- **[SAFE-2]** USDA FSIS, “Leftovers and Food Safety”, URL https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/leftovers-and-food-safety, truy cập nguồn qua kết quả tìm kiếm, mở trực tiếp 403 trong phiên cập nhật: làm lạnh thức ăn dễ hỏng trong 2 giờ (1 giờ khi trên 32°C); bảo quản cơm đúng cách và từ chối cơm không rõ lịch sử. Không coi hâm lại là phương pháp phục hồi một mẻ đã bảo quản không an toàn.
- **[SAFE-3]** An toàn nguyên liệu: tránh rửa gà sống gây phát tán nước bắn lên bề mặt; dùng dụng cụ tách sống/chín, làm sạch bàn và tay; kiểm soát dị ứng qua nhãn thực tế. Các cảnh báo là lớp biên tập kiểm duyệt riêng, không tự nhận nguồn công thức đã đảm bảo.

## Đối chiếu ingredient IDs với đề xuất AGY — không tự ghi catalog

Đã đọc nhánh `research/ingredient-dictionary`, file `docs/research/ingredient-dictionary-proposal.md`; các ID trong đó **mới là đề xuất**, chưa có JSON/contract v1 freeze. Không lấy ID Việt hóa cũ như `trung-ga` hoặc `gao-te-kho` làm canonical cuối cùng khi AGY đang đề xuất danh mục tiếng Anh.

| Nội dung | ID AGY tương ứng / hành động |
|---|---|
| Trứng gà sống vs luộc | `egg-chicken-raw` và `egg-chicken-boiled` riêng; **thêm đề xuất `egg-duck-raw`** cho lựa chọn ở #9, không alias với gà |
| Gạo tẻ/nếp/cơm | `rice-regular-dry`, `rice-glutinous-dry`, `rice-cooked` tách 3 trạng thái; #4 `gạo` chưa chắc gạo tẻ |
| Cà chua tươi/sốt | `tomato-fresh-raw` ≠ `tomato-sauce` (nếu chế biến nội bộ thì sốt là output) |
| Đậu chiên/trắng | `tofu-fried` ≠ `tofu-plain`; #10 chỉ đậu chiên sẵn |
| Khoai lang sống/hấp | `sweet-potato-raw` ≠ `sweet-potato-steamed`; không tự dùng `edibleYield=1` |
| Đậu xanh | `mung-bean-split-dry` khi đã cà vỏ ≠ `mung-bean-whole-dry` |
| Thịt heo bằm/gà | `pork-minced-raw`, `chicken-meat-raw`; đề xuất `chicken-breast-raw` nếu catalog yêu cầu cut, không auto alias |
| Chanh và nguyên liệu chưa phủ | AGY có `lime-fresh` và `lemon-fresh` riêng; phải xác nhận loại ở #1. **Đề xuất ID mới**: mì ăn liền đúng SKU, cải bẹ xanh (không dùng `choy-sum-fresh`), hành tím, hành lá, hành tây, dầu hào, nước mắm, dầu mè, ức gà, nấm hương khô, trứng vịt; tránh trùng nghĩa với các ID AGY sau khi bổ sung |
| Nhóm mua | `purchaseGroupId` theo quy tắc AGY; không gộp raw/cooked, whole/edible, fresh/processed. `piece↔g`, `g↔ml`, `raw↔cooked` đều `unknown` nếu thiếu nguồn |

## Checklist và bàn giao

- **Ba món blocked:** #3 số suất và đặc tả phiên bản/rượu nấu ăn; #4 nhiệt độ gà/bột ngô/dầu/nước thiếu; #8 đơn vị mua, g/5 phần, edible yield. Đã tìm nguồn đúng món cho cả ba nhưng chưa đủ để phát hành hay scale/mua sắm tự động.
- **Các món còn lại:** #1 muối; #2 cà rốt/trứng; #5/#9 link trực tiếp và bao bì/phân rã gia vị; #6 nguồn gốc cơm nguội; #7 chọn tỷ lệ và bảo quản hai lần hấp; #10 bột ngọt; tất cả phải được reviewer chốt và thử bếp theo mức rủi ro.
- **Ràng buộc toàn batch:** `nutrition=null`, `kcal=null`, `edibleYield=unknown`, `image=null`, `verified=false`, không ước giá hoặc tính chính xác lượng mua khi chưa có conversion; dị ứng trứng, lúa mì, đậu nành, cá, nhuyễn thể, mè và khả năng nhiễm chéo cần rà từng sản phẩm. Không nêu chắc món nào không gây dị ứng chỉ vì không thấy trong công thức.
- **Chuyển AGY:** đối chiếu bảng ID ở trên với proposal T03, không merge ID vào catalog khi chưa có T02; reviewer nội dung chọn biến thể và giải quyết mâu thuẫn, reviewer an toàn duyệt quy trình. Chủ dự án quyết chính sách công thức có rượu, ảnh/licence, suất ăn. Không tự `verified` để đạt 30 món.

**Kết quả bàn giao:** `researched=10/10`, `blocked=3` (#3/#4/#8), `verified=0`, `published=0`. File DUY NHẤT: `docs/research/batch-A.md`, nhánh `research/batch-a`, draft PR https://github.com/MMSsy596/Solar_Master_Chef/pull/7. Nghiên cứu xong ở mức hồ sơ nháp; công việc xuất bản bị chặn bởi review/contract, không coi T04 là done.

# AGY — Đối chiếu nguồn A/B/C và ID nguyên liệu cho 30 món (T03 research)

**Ngày lập:** 2026-09-20. **Trạng thái:** DRAFT, không phải `content/`, không phải công thức `verified`. **Owner:** AGY. **Task:** [T03 #3](https://github.com/MMSsy596/Solar_Master_Chef/issues/3). Đọc cùng `ingredient-dictionary-proposal.md`; **bảng đối chiếu này cập nhật và sửa các dự đoán từ backlog trong bảng 30 món của proposal ban đầu**. Hai tài liệu chỉ được chốt thành canonical sau review T02, không áp dụng quan hệ thay thế trong ứng dụng từ tài liệu này.

## 1. Bằng chứng đầu vào, số lượng và tình trạng

- Đã đọc đúng ba hồ sơ nghiên cứu từ các nhánh của nhóm tương ứng: [A / PR #7](https://github.com/MMSsy596/Solar_Master_Chef/pull/7) (`research/batch-a`, `docs/research/batch-A.md`), [B / PR #10](https://github.com/MMSsy596/Solar_Master_Chef/pull/10) (`research/batch-b`, `docs/research/batch-B.md`), [C / PR #9](https://github.com/MMSsy596/Solar_Master_Chef/pull/9) (`research/batch-c`, `docs/research/batch-C.md`). **30/30 hồ sơ đã có URL nguồn công thức theo nhóm, nhưng chỉ là báo cáo nghiên cứu; chưa phải 30 công thức được kiểm chứng độc lập.** A: 4 blocked (#3,4,7,8); B: 1 (#20); C: 2 (#25,27). Tổng **7 blocked, 23 hồ sơ còn lại needs_review, 0 verified** theo trạng thái các nhóm; blocked cũng cần review.
- AGY mở và đọc trực tiếp ba bài nguồn quan trọng trong phiên này: [#21 canh mồng tơi tôm](https://www.dienmayxanh.com/vao-bep/cach-nau-canh-mong-toi-nau-tom-tuoi-thanh-mat-sieu-don-gian-09728), [#25 bún đậu](https://vnexpress.net/doi-song-cooking-bun-dau-mam-tom-ha-noi-4886948.html), [#27 sữa chua hoa quả](https://www.dienmayxanh.com/vao-bep/cach-lam-sua-chua-dam-hoa-qua-thom-ngon-mat-lanh-cho-ngay-he-17696). Các URL còn lại trong bảng dưới **được chuyển từ hồ sơ nghiên cứu A/B/C, AGY chưa xác nhận trực tiếp từng trang**. Các tác giả/ngày trong bảng là metadata do nhóm ghi nhận, chưa mặc định đã AGY xác minh.
- Tất cả nguồn công thức: truy cập theo báo cáo nhóm **2026-09-20**, quyền tái sử dụng nguyên văn và ảnh **CHƯA được xác nhận**; không dùng lại ảnh hay sao chép diễn đạt. Riêng VnExpress có tuyên bố bản quyền trong hồ sơ. Nguồn thương mại/đa biến thể không được gộp công thức. Không suy ra giấy phép từ URL công khai. `image = null`, `kcal = unknown`, reviewer chưa chỉ định; chưa có test bếp. Ba URL AGY mở chỉ chứng minh có trang và nội dung nhìn thấy, không chứng minh an toàn/giấy phép.
- `main` được kiểm tra trước tài liệu: chỉ README; [T01 PR #6](https://github.com/MMSsy596/Solar_Master_Chef/pull/6) đang draft, **chưa merged**, T02 chưa frozen. Chỉ nghiên cứu Markdown; **không ghi JSON vào `content/`** và không sửa batch A/B/C hay docs board của maintainer.

## 2. Source register — một nguồn chính trên mỗi món, không đồng nhất với quyền xuất bản

Ký hiệu `A/B/C` là dữ liệu **đã đọc trong hồ sơ nhóm**, `D` là AGY cũng mở trực tiếp trang (chỉ #21/#25/#27); `BL` là **blocked**, `RV` là **needs_review**. Ngày truy cập A/B/C: 2026-09-20 (theo nhóm). Quyền dùng lại chữ/ảnh **unknown cho toàn bộ 30 dòng**. Tác giả chỉ ghi khi hồ sơ nhóm xác định; `?` nghĩa chưa xác định. Mọi bài có nhiều biến thể phải giữ đúng biến thể đã chọn.

| # / recipe ID | Nguồn chính được nhóm đăng ký | Tác giả/biên tập theo hồ sơ | Đọc / trạng thái |
|---|---|---|---|
| 01 `trung-luoc` | [Điện máy XANH — luộc trứng gà](https://www.dienmayxanh.com/vao-bep/cach-luoc-trung-ga-ngon-dung-thoi-gian-va-nhiet-do-de-boc-vo-23630) | ? | A / RV |
| 02 `banh-mi-op-la` | [Điện máy XANH — bánh mì trứng](https://www.dienmayxanh.com/vao-bep/cach-lam-banh-mi-trung-op-la-ngon-an-sang-kieu-moi-day-du-23491) | Nguyễn Cao Kiều Mi (biên tập) | A / RV |
| 03 `chao-thit-bam` | [Điện máy XANH — cháo thịt bằm **có trứng**](https://www.dienmayxanh.com/vao-bep/cach-nau-chao-thit-bam-trung-ga-don-gian-thom-ngon-ho-tro-12649) | Phan Thanh Trầm (biên tập) | A / BL, sai biến thể |
| 04 `chao-ga` | [Điện máy XANH — cháo gà nguyên con **kèm gỏi**](https://www.dienmayxanh.com/vao-bep/cach-nau-chao-ga-nguyen-con-ngot-mem-thit-khong-bi-bo-chao-23568) | ? | A / BL, sai phạm vi |
| 05 `mi-xao-rau` | [Điện máy XANH — mì xào rau cải, **biến thể 1**](https://www.dienmayxanh.com/vao-bep/2-cach-lam-mi-xao-rau-cai-thanh-dam-ngon-ngot-don-gian-doi-vi-08327) | Lương Thị Thanh Trúc (biên tập) | A / RV; source chỉ xác minh từ kết quả tìm kiếm ở nhóm |
| 06 `com-rang-trung` | [Điện máy XANH — cơm chiên trứng](https://www.dienmayxanh.com/vao-bep/com-chien-trung-cuc-ngon-cho-mua-mua-00365) | ? | A / RV, lịch sử cơm |
| 07 `xoi-dau-xanh` | [BlueStone — xôi đậu xanh **lá dứa, cốt dừa**](https://www.bluestone.com.vn/blogs/vao-bep/xoi-dau-xanh-bang-noi-com-dien) | ? | A / BL, sai biến thể |
| 08 `khoai-lang-hap` | [Điện máy XANH — kỹ thuật hấp](https://www.dienmayxanh.com/vao-bep/bo-tui-cac-meo-hap-khoai-lang-ngon-ngot-va-van-giu-duoc-chat-11124) | ? | A / BL, không có recipe độc lập; **không** lấy suất từ món sấy |
| 09 `trung-chien-ca-chua` | [Điện máy XANH — trứng cà, **biến thể 1**](https://www.dienmayxanh.com/vao-bep/3-cach-lam-trung-chien-ca-chua-kim-chi-va-rau-cu-cuc-ngon-don-04218) | Nguyễn Ngọc Phương Trinh (biên tập) | A / RV; nguồn cho trứng gà **hoặc** vịt |
| 10 `dau-phu-sot-ca` | [Điện máy XANH — đậu sốt cà, **biến thể 1**](https://www.dienmayxanh.com/vao-bep/cach-lam-dau-hu-sot-ca-chua-chay-don-gian-de-lam-cho-bua-com-10227) | ? | A / RV; dùng **đậu đã chiên** |
| 11 `thit-kho-trung` | [Điện máy XANH — thịt kho trứng không nước dừa](https://www.dienmayxanh.com/vao-bep/cach-lam-thit-kho-trung-khong-can-nuoc-dua-van-ngon-dam-da-10107) | Thanh Trinh (đóng góp), Đinh Thị Bích Thảo (biên tập) | B / RV |
| 12 `ca-kho-to` | [Điện máy XANH — cá kho tộ miền Tây](https://www.dienmayxanh.com/vao-bep/cach-nau-ca-kho-to-mien-tay-man-ngot-dam-da-ngon-chuan-bai-22786) | Bùi Kim Tuyền (biên tập) | B / RV, cá basa có xương |
| 13 `ga-rang-gung` | [VnExpress — gà rang gừng](https://vnexpress.net/doi-song-cooking-ga-rang-gung-mon-don-gian-nhung-hao-com-4298434.html) | Bùi Thủy | B / RV |
| 14 `thit-xao-sa` | [YummyDay — ba chỉ xào sả ớt](https://yummyday.vn/thit-lon-xao-sa-ot-457) | Nhã An; **ngày bài mâu thuẫn, chưa chốt** | B / RV |
| 15 `canh-rau-ngot-thit` | [Kamereo — rau ngót thịt bằm](https://kamereo.vn/blog/vi/canh-rau-ngot-thit-bam/) | phuongnga291103 | B / RV |
| 16 `canh-bi-do` | [Điện máy XANH — bí đỏ thịt bằm, **biến thể 1**](https://www.dienmayxanh.com/vao-bep/cach-nau-canh-bi-do-thit-bam-ngon-ngot-hap-dan-cho-bua-com-10185) | ? | B / RV; phải ghi tên biến thể |
| 17 `canh-chua-ca` | [VnExpress — canh chua cá **lóc**](https://vnexpress.net/doi-song-cooking-canh-chua-ca-loc-4597804.html) | Bùi Thủy | B / RV; không dùng ID cá chung |
| 18 `rau-muong-luoc` | [Kingfoodmart — rau muống luộc](https://kingfoodmart.com/bai-viet/cach-luoc-rau-muong-gion-ngon-khong-tham) | ? | B / RV |
| 19 `cai-ngot-xao-toi` | [Điện máy XANH — cải ngọt xào, **biến thể 2**](https://www.dienmayxanh.com/vao-bep/cach-lam-cai-ngot-xao-toi-thom-ngon-dan-da-cho-bua-com-gia-08889) | Cao Thanh Nhàn (đóng góp), Nguyễn Quốc Vũ (biên tập) | B / RV |
| 20 `tom-rim` | [VnExpress — tôm rim mặn ngọt](https://vnexpress.net/cach-lam-tom-rim-man-ngot-4400373.html) | Thủy Tiên (đóng góp) | B / BL, không số suất |
| 21 `canh-mong-toi-tom` | [Điện máy XANH — mồng tơi **tôm tươi**](https://www.dienmayxanh.com/vao-bep/cach-nau-canh-mong-toi-nau-tom-tuoi-thanh-mat-sieu-don-gian-09728) | Nguyễn Tám (đóng góp), Nguyễn Thị Bích Phượng (biên tập) | C+D / RV |
| 22 `goi-cuon-tom-thit` | [Gofood — gỏi cuốn, **biến thể 1**](https://gofood.vn/tin-tuc/cach-lam-goi-cuon-tom-thit.html) | Gofood, cá nhân ? | C / RV, không số suất |
| 23 `com-ga-xe` | [VnExpress — cơm gà Hội An](https://vnexpress.net/doi-song-cooking-com-ga-hoi-an-4298407.html) | Bùi Thủy | C / RV, thịt xé derived |
| 24 `bun-thit-xao` | [VnExpress — bún thịt xào](https://vnexpress.net/doi-song-cooking-bun-thit-xao-4630855.html) | Bùi Thủy | C / RV, thiếu gram bún |
| 25 `bun-dau-mam-tom` | [VnExpress — bún đậu Hà Nội](https://vnexpress.net/doi-song-cooking-bun-dau-mam-tom-ha-noi-4886948.html) | Bùi Thủy | C+D / BL, chưa chứng nhận mắm tôm |
| 26 `dau-phu-chien-sa` | [Điện máy XANH — đậu chiên sả, **biến thể 1**](https://www.dienmayxanh.com/vao-bep/2-cach-lam-dau-hu-chien-sa-ot-va-chien-trung-muoi-thom-ngon-01930) | Quỳnh Phạm (đóng góp), Lương Thị Thanh Trúc (biên tập) | C / RV |
| 27 `sua-chua-hoa-qua` | [Điện máy XANH — sữa chua hoa quả](https://www.dienmayxanh.com/vao-bep/cach-lam-sua-chua-dam-hoa-qua-thom-ngon-mat-lanh-cho-ngay-he-17696) | Uyen To Le (đóng góp), Võ Thị Khánh Hòa (biên tập) | C+D / BL, khẩu phần bất thường |
| 28 `che-dau-xanh` | [VnExpress — chè đỗ đãi, đậu xanh **còn vỏ**](https://vnexpress.net/doi-song-cooking-che-do-dai-ha-noi-nau-theo-loi-xua-4765240.html) | Bùi Thủy | C / RV, tỷ lệ nước thiếu thứ nguyên |
| 29 `sinh-to-chuoi` | [Điện máy XANH — sinh tố chuối, **biến thể 1**](https://www.dienmayxanh.com/vao-bep/sinh-to-chuoi-bo-duong-dep-da-01006) | Lê Nguyễn Thu Hương (biên tập) | C / RV |
| 30 `nuoc-chanh` | [Hlstar — nước chanh truyền thống, **biến thể 1**](https://giadunghlstar.vn/blogs/kien-thuc/10-cong-thuc-lam-nuoc-ep-chanh-don-gian-tai-nha) | Support (tên hiển thị) | C / RV, không số suất |

**Nguồn đối chiếu bổ sung không phải công thức chính:** #08 [món khoai sấy](https://www.dienmayxanh.com/vao-bep/2-cach-lam-khoai-lang-say-deo-cuc-ngon-va-an-toan-tai-nha-01551); #15 [canh rau ngót VnExpress](https://vnexpress.net/doi-song-cooking-hai-kieu-nau-canh-rau-ngot-4473606.html); #18 [rau muống kiểu Hà Nội](https://vnexpress.net/doi-song-cooking-luoc-rau-muong-cuon-kieu-ha-noi-xua-4690738.html); #22 [gỏi cuốn DMX](https://www.dienmayxanh.com/vao-bep/mach-ban-cach-lam-goi-cuon-tom-thit-thom-ngon-cho-ngay-tet-00439); #25 [bún đậu VietNamNet](https://vietnamnet.vn/cach-lam-bun-dau-mam-tom-chuan-vi-don-gian-tai-nha-2266902.html). **Không trộn lượng hoặc số suất của hai URL.** Không có giấy phép sử dụng ảnh nào đã được chứng thực cho 30 món.

## 3. Crosswalk dữ liệu nguồn → 41 IDs ứng viên hiện có (không tự chốt ID mới)

| # | Đối chiếu danh tính/source form chính và hành động AGY | Quy đổi/nhãn chặn |
|---|---|---|
| 01 | Trứng gà sống nguyên vỏ → `egg-chicken-raw`; trứng luộc là output, **không mua hai lần**. | Trứng 10 quả ≠ 10 suất; muối danh sách/bước khác nhau. |
| 02 | `egg-chicken-raw`; bánh mì nguồn chưa chốt quy cách `bread-wheat-baguette`; cần **khoai tây, cà rốt, hành củ, tỏi, hành/ngò** ngoài 41 IDs. | Cà rốt có trong bước nhưng thiếu định lượng; gia vị và trứng lòng đào chặn review. |
| 03 | `rice-regular-dry` + `rice-glutinous-dry` + `pork-minced-raw` là từ biến thể **có trứng**; không xóa trứng khỏi bài rồi nhận là công thức nguồn đã xác minh. | Tìm nguồn cháo thịt bằm đúng đích; nước 1 lít chỉ thuộc biến thể, không tự nhập. |
| 04 | Nguồn mua **gà nguyên con có xương**: `chicken-meat-raw` chưa đủ cut; cần đề xuất `chicken-whole-bone-in-raw`. Thịt chín và nước luộc là outputs của gà, không thêm vào giỏ. | 2 kg nguyên con ≠ 2 kg thịt; nửa chén gạo không có gram. |
| 05 | Cần `instant-noodles-pack-unknown`, `mustard-greens-fresh`, hành tím, dầu hào/dầu; không dùng ID `rice-vermicelli-dry` cho mì gói. | Chưa biết g/gói, thương hiệu và allergens cụ thể. |
| 06 | `rice-cooked` nguồn là cơm nguội, không đồng nhất `rice-regular-dry`; `egg-chicken-raw`, hành, nước mắm. | Không allocate cơm tồn thiếu lịch sử bảo quản; 3 chén ≠ gram. |
| 07 | **Chỉ `mung-bean-split-dry`**, gạo nếp; lá dứa, dừa nạo, lạc/mè topping của biến thể. | Không thay bằng `mung-bean-whole-dry`; nước vắt cốt không là nước ăn cuối. |
| 08 | `sweet-potato-raw` mua; `sweet-potato-steamed` là thành phẩm; không tự chuyển vỏ/sống→chín. | Chưa có số suất/mass nguồn món hấp độc lập; số liệu món sấy KHÔNG dùng. |
| 09 | Cà chua nguồn gồm **100 g cà chua lớn + 100 g cà chua bi** (cần giữ variety ở dòng hoặc IDs); trứng **gà HOẶC vịt** (thiếu ID vịt). | Không gộp hai kiểu cà hoặc gán tất cả là trứng gà; gia vị hỗn hợp 10 g chưa bóc tách. |
| 10 | Nguồn mua **đậu hũ chiên sẵn** → `tofu-fried`, **không phải `tofu-plain` trong bảng dự đoán cũ**; cà chua tươi → `tomato-fresh-raw`, không phải `tomato-sauce`. | 3 miếng, 2 quả chưa có g; MSG danh sách/bước mâu thuẫn. |
| 11 | Trứng nguyên vỏ `egg-chicken-raw`; thịt nguồn để cut cần review, có thể chọn `pork-belly-raw` nếu xác minh quyết định mua. | Nước ngập thịt, lượng gia vị giữa bảng/bước khác nhau. |
| 12 | **Cá basa cắt khúc còn xương**: thiếu ID loài/cut; dừa tươi 'lấy nước' ml chưa rõ, không dùng g `coconut-shredded` để suy ml. | 800 g cân lúc nào, 1 quả dừa→ml unknown; cá basa ≠ cá lóc. |
| 13 | Gà có xương 800–900 g, **không** `chicken-meat-raw` nếu hiểu thịt không xương; gừng băm/sợi chỉ là hai `preparation` của cùng củ gừng mua. | Hạt nêm 1 tsp ở bảng vs 1.5 tsp ở bước; nước mắm khoảng 1.5–2 tbsp. |
| 14 | Nguồn **ba chỉ** 300–400 g → `pork-belly-raw`; `pork-shoulder-raw` **không** phải lựa chọn nguồn tương đương như dự đoán cũ. | `muỗng` không loại = unknown; dầu hào có nhuyễn thể, nhãn khác có thể thêm soy/wheat. |
| 15 | `rau-ngot-fresh`, `pork-minced-raw` cut chưa biết; 200 g rau trước/sau nhặt chưa xác định. | Gia vị nguồn có lượng lớn ở bước, cần reviewer và nhãn. |
| 16 | `pumpkin-whole-raw` hay `pumpkin-flesh-raw` phải dựa vào cân trước/sau gọt, không tự thay; **thịt xay heo có mỡ** cần form cụ thể. | 500 g bí stage unknown, hạt nêm lượng lớn, chỉ dùng biến thể 1. |
| 17 | Cá lóc cắt khúc có xương ≠ cá basa #12; cần ID `snakehead-fish-bone-in-raw`; **dọc mùng/bạc hà là thân ráy dùng ăn, KHÔNG là mint leaf**. | 400 g cá hai khúc không phải phi lê, 1/2 dứa không phải gram, nhiều gia vị thiếu lượng; dọc mùng cần kiểm tra xử lý. |
| 18 | `water-spinach-fresh` 500 g stage cân trước/sau nhặt unknown; bó không là phép chuyển g. | Thể tích nước luộc unknown, seasoning concentration unknown. |
| 19 | `choy-sum-fresh` 500 g before/after trim unknown, `garlic-fresh` 5 tép; sản phẩm dầu hào cần ID/nhãn. | 5 tép không suy gram, dầu không biết lượng; chỉ biến thể 2. |
| 20 | Nguồn **tôm bạc 500 g** trước/sau cắt đầu chưa rõ, có bóc vỏ hay không chưa chốt; không ép vào `shrimp-whole-shell-on-raw` hoặc `shrimp-peeled-raw`. | Số suất, hành/tỏi, loại muỗng, yield đều chưa có: blocked. |
| 21 | 4 con tôm tươi mua, **bóc đầu/vỏ khi sơ chế**, thịt tôm là derived; `malabar-spinach-fresh` 200 g. | Nguồn trực tiếp: 15 phút ướp dù đầu bài 10 phút chuẩn bị + 5 phút chế biến; danh sách ghi gia vị 'ít' nhưng bước nêu lượng riêng và nhiều đường/hạt nêm — chặn. |
| 22 | Tôm 300 g sống và thịt heo 300 g sống là inputs form/cut chưa rõ; `shrimp-peeled-cooked` là output **không mua thêm**; `rice-vermicelli-fresh` 200 g, `rice-paper-dry` 10 lá. | Không có `base_servings`; 10 lá không bằng 10 suất; rau/nước chấm chưa định lượng. |
| 23 | **1 con gà nguyên** là input, `chicken-shredded-cooked` và nước luộc là derived **không double-count**; gạo tẻ 200 g + nếp 1 nắm. | Gà 1.5–1.6 kg có xương, lượng nước luộc/rice yield unknown; cơm chín lưu trữ phải review. |
| 24 | Thịt **nạc dăm** 500 g (thiếu ID, không phải ba chỉ/nạc vai mặc định), `rice-vermicelli-fresh` nhưng lượng bún unknown. | Giá đỗ 250 g, rau và nước sốt chưa cân; không tự tính giỏ đầy đủ. |
| 25 | **Đậu phụ trắng** 8 bìa mua → `tofu-plain`, chiên thành output; bún **đồng xu** 800 g cần subtype/SKU; chân giò lọc xương 400 g, chả cốm 300 g, mắm tôm phải SKU thực. | Nguồn trực tiếp: danh sách ghi mắm tôm trong gia vị không lượng, bước hướng dẫn **2 thìa canh**; đây là dữ kiện nguồn, KHÔNG gán g/ml hay chứng minh an toàn dùng sống. |
| 26 | `tofu-plain` 4 miếng mua → thành `tofu-fried`, sả 2 cây; không mua `tofu-fried` thêm. | Dầu 100 ml **đổ vào chảo ≠ dầu ăn vào người**, 170°C/20 phút là cài đặt một thiết bị, không phải chuẩn an toàn. |
| 27 | **Sữa chua có đường** 1 hộp: `yogurt-dairy-plain` chưa đủ subtype; thêm dưa hấu/nho/xoài/thanh long/táo/lê, sữa đặc, siro dâu tằm, hạt é HOẶC chia. | Trang trực tiếp xác nhận ghi **1 suất cùng 1/2 dưa hấu + nhiều quả nguyên**; không tự chia suất hay chuyển hộp/quả→gram, blocked. |
| 28 | `mung-bean-whole-dry` 200 g, **đãi vỏ là bước chế biến**, không đồng nhất đậu xanh cà vỏ mua sẵn; đường 200 g theo nguồn. | Tỷ lệ đậu:nước 1:3/1:4 thiếu thứ nguyên, không gán ml. |
| 29 | `banana-fresh` 2 quả trước bóc, sữa tươi không đường 100 ml, sữa đặc, đường; không trộn 11 biến thể khác. | Quả→g, đá, dầu/sữa SKU, lượng thành phẩm unknown; đồ uống optional. |
| 30 | Nguồn chỉ ghi **chanh 2 quả**, chưa phân biệt `lime-fresh` với `lemon-fresh`, giữ `citrus-identity-unknown` trước khi chốt; `water-potable` 200 ml, đường **HOẶC** mật ong. | 2 quả ≠ hằng số 50 ml cốt, không biết số ly/suất, đá unknown; optional drink không auto shopping. |

## 4. Bổ sung ID đề xuất / collision / điều kiện canonical

**Đề xuất thêm, chưa tạo JSON:** `egg-duck-raw` (#09), `chicken-whole-bone-in-raw` (#04/#23), `chicken-bone-in-cut-raw` (#13), `instant-noodles-pack-unknown` và `mustard-greens-fresh` (#05), `potato-raw`, `carrot-fresh`, `shallot-fresh`, `scallion-fresh`, `cilantro-fresh`, `onion-fresh` (#02), `fish-basa-bone-in-raw` (#12), `fish-snakehead-bone-in-raw` (#17), `taro-stalk-fresh` (#17), `tamarind-whole`, `okra-fresh`, `bean-sprouts-fresh`, `pineapple-whole-raw` (#17), `pork-lean-fatty-raw` (#24, nạc dăm — cần tên cut duyệt), `pork-hock-boneless-raw`, `rice-vermicelli-coin-fresh`, `cha-com-sku-unknown` (#25), `yogurt-dairy-sweetened` (#27), `milk-fresh-unsweetened`, `milk-condensed-sweetened`, `mulberry-syrup`, `basil-seed-dry` (#27/#29), `fish-sauce-sku-unknown`, `oyster-sauce-sku-unknown`, `seasoning-powder-sku-unknown`, `cooking-oil-sku-unknown`, `salt-plain`, `msg`, `pepper-ground` (nhiều món). Đây là **các tên đang cần quyết định danh tính**, không phải tuyên bố đầy đủ toàn bộ ingredient lines. Thiếu các SKU/rau/gia vị khác sẽ được xác định trong T03 sau T02; không cho placeholder SKU vào catalog production.

| Collision | Lựa chọn 1 | Lựa chọn 2 | Đề xuất AGY trước contract review |
|---|---|---|---|
| Sống/chín | ID riêng cho form | Một ID + `form/preparation` ở recipe/stock line | Dùng ID riêng **khi là hàng mua khác hoặc trạng thái tồn kho không thể hoán đổi**; các outputs chế biến dùng derived graph, không ghi thêm purchase line. T02 quyết định biểu diễn field. |
| Bún | `rice-vermicelli-fresh` chung | Thêm `rice-vermicelli-coin-fresh` | Chỉ gộp nếu SKU/khả năng thay thế và quy cách được reviewer xác nhận; hiện chưa gộp bún đồng xu với bún sợi. |
| Tôm | ID chung `shrimp-whole-shell-on-raw` | Tách loài/tình trạng đầu/vỏ/trạng thái cân | Giữ form unknown trong research, chờ SKU thực và cân; không đồng nhất tôm bạc, tôm nguyên, tôm bóc vỏ. |
| Gà | Mua thịt gà và thịt xé như hai dòng | Gà nguyên con mua → thịt xé/nước dùng derived | Chọn đường derived ở #04/#23 chống mua/trừ kho hai lần; phải có yield source hoặc ghi unknown. |
| Gia vị đóng gói | Alias một nhóm chung | SKU cụ thể và ingredient composite + allergen label | Chỉ chốt composite/label ở SKU được dùng; khác hạt nêm cá/thịt/chay. Không gắn `allergen-free` từ tên nguyên liệu. |
| Rau/củ cân trước/sau | Dùng chung một quantity | Ghi `purchaseForm`, `weighedAt`, `edibleQuantity` tách biệt | Tách semantics; không điền yield=1 hoặc bó→g. Đề xuất field thuộc T02/ADR nếu contract chưa hỗ trợ. |
| Chanh | Tự suy chanh ta/lime | Giữ chanh unspecified cho #30 | Giữ unspecified, chỉ chọn lime/lemon sau khi nguồn/SKU xác định; không coi lime/lemon alias. |

**Group mua:** Không áp dụng `purchaseGroupId=self` như cam kết gộp theo món; đây chỉ là giá trị tạm trong proposal cũ. T03 phải xác định `purchasable input`, trạng thái tồn kho, quyền thay thế và nhóm hiển thị riêng; nước luộc, trứng luộc từ trứng sống, thịt gà xé từ gà nguyên, đậu chiên tại bếp **không cộng lượt mua**. Nếu schema không hỗ trợ derived graph, giữ recipe blocked về giỏ hàng hoặc mở ADR, không hack ID.

## 5. Phát hiện QA độc lập từ ba trang AGY mở

1. **#21:** source trực tiếp ghi 4 con tôm/200 g rau, bước bóc đầu/vỏ, ướp **15 phút** và dùng 1 L nước; mục đầu bài ghi 10 phút chuẩn bị + 5 phút chế biến. Không tự dùng 15 phút làm tổng elapsed. Bước có đường/hạt nêm nhiều hơn dòng danh sách tổng quát `ít`: yêu cầu người nấu kiểm tra lại lượng, không im lặng coi là recipe đã được chuẩn hóa.
2. **#25:** source trực tiếp có **8 bìa đậu, 800 g bún đồng xu, 400 g chân giò, 300 g chả cốm**; phần hướng dẫn pha mắm ghi **2 thìa canh** dù nguyên liệu không ghi số. Bài khẳng định dầu nóng/rượu giúp diệt vi khuẩn trong mắm; AGY **không xác nhận tuyên bố này**, không dùng làm căn cứ phát hành, cần kiểm tra nhà sản xuất, nhãn và chuyên gia an toàn. Không sao chép bài/ảnh.
3. **#27:** nguồn trực tiếp ghi `cho 1 người` và một lượng trái cây lớn (1/2 dưa hấu, 1 xoài, 1 thanh long, 1 táo, 1 lê, 8 nho) cùng 1 hộp sữa chua có đường; không tự sửa thành nhiều suất, phải đo và quyết định lại. Bài có lời quảng bá dinh dưỡng; không đưa nhận định giảm cân vào ứng dụng.

**Giới hạn QA:** 3/30 trang nguồn chính AGY đã đọc trực tiếp, 27 còn dựa trên hồ sơ research; các nguồn đối chiếu bổ sung và an toàn thực phẩm chỉ mới được đọc qua tài liệu nhóm trong pha crosswalk này. Không có phép dùng ảnh được xác nhận, không có review an toàn độc lập, không có schema validator, không cook-test. Ghi rõ `source_data_verified=false` cho tất cả recipe cho đến khi có đối chiếu đầy đủ mỗi URL/biến thể/suất, reviewer và quyền hợp lệ.

## 6. Quy trình tiếp theo và điều kiện chặn

1. **Review tài liệu này trong PR #5**, sửa dự đoán matrix cũ theo crosswalk; reviewer chốt identity, form, nhóm mua, đặc biệt #09/#10/#14/#20/#23/#25/#27. Reviewer cần mở từng trang nguồn chưa trực tiếp kiểm và xác nhận metadata/ảnh/định lượng; nơi mismatch ghi `needs_revision`.
2. Đợi **T01 review + merge, T02 review + merge + frozen**. Kiểm tra schema `ingredient`, `recipe`, `sources` và validator thực tế trên `main`. Không tạo/đổi schema trong PR AGY; thay đổi contract phải do owner thông qua ADR.
3. Chỉ sau T02 và source approvals mới tạo `content/ingredients/` và `content/sources` trên nhánh T03 riêng, chạy validator và PR review. Conversion chỉ khi có nguồn/SKU/đo; cần phân biệt quantity unknown, optional và alternatives. Không suy ra kcal hay purchase pack.
4. Sau T03 đã review, T04 làm theo lô **5–10 món tối đa**, từng món cần reviewer có thẩm quyền về nguồn/định lượng/quyền/an toàn, rồi CI mới xem xét `verified`; blockers #03/#04/#07/#08/#20/#25/#27 không được tự vượt gate. `main` không direct push, không force push, không tự merge.

**Handoff:** Research A/B/C: 30 nguồn chính **được nhóm đăng ký**, 3 AGY xem trực tiếp, 7 hồ sơ blocked; 41 ID proposal ban đầu chỉ là tập ứng viên chưa phủ đủ; tài liệu hiện tại là bản sửa và danh sách bổ sung, không có dữ liệu JSON được phát hành. **Task T03 vẫn blocked về implementation cho tới khi T02 frozen.**
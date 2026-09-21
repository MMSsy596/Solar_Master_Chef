# T03 / AGY — Source-to-ingredient crosswalk v3 (30 hồ sơ, schema v1 đã merge)

**Cập nhật:** 2026-09-21 (Asia/Bangkok). **Owner:** AGY, [Issue #3](https://github.com/MMSsy596/Solar_Master_Chef/issues/3), [research PR #5](https://github.com/MMSsy596/Solar_Master_Chef/pull/5). **TRẠNG THÁI RESEARCH, KHÔNG PHẢI 30 RECIPE JSON VERIFIED.** [Bản v2 nguyên trạng trước cập nhật](https://github.com/MMSsy596/Solar_Master_Chef/blob/519746dc49249565b209523d25bd463c7c7bf7b9/docs/research/ingredient-source-crosswalk.md) còn truy cập để đối chiếu lịch sử. Bốn source-primary A03/A04/A07/A08 đã sửa ở v2, không đảo về nguồn cũ. Dùng [source-access-audit](source-access-audit.md) để không trộn lần QA và AGY.

**Schema authority:** T02 [PR #19](https://github.com/MMSsy596/Solar_Master_Chef/pull/19) merged `31bdd3f6076e829f3bf74daa3610f9a8ef5e1ec1`; [work package `main`](https://github.com/MMSsy596/Solar_Master_Chef/blob/main/docs/governance/NEXT_AGENT_WORK_PACKAGES_20260920.md), board `ac4b99760ddc511005d4ca5a3adf989f83c86e46`. AGY đã mở [draft T03 JSON PR #30](https://github.com/MMSsy596/Solar_Master_Chef/pull/30) trên nhánh riêng, HEAD `888f6eb45a9f109b6f1066b2c50cfac16aac14e8`: đúng 7 canonical input records tạm + 30 URL source pointers, **0 recipes**. CI exact HEAD [35525413284](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35525413284) SUCCESS, `validate:content` trong build thấy 7 nguyên liệu/30 nguồn hợp schema; CI không chứng minh licensing, an toàn, nhãn, số suất, yield hay dị ứng.

**Provenance snapshot:** A [#7](https://github.com/MMSsy596/Solar_Master_Chef/pull/7) `fc4460e6c62e884b8219317092f368897822d487`, B [#10](https://github.com/MMSsy596/Solar_Master_Chef/pull/10) `92003e5eefc546a423dd93ff46e439e69271979a`, C [#9](https://github.com/MMSsy596/Solar_Master_Chef/pull/9) `606f68d541d9d149c5ad2f8d23f86831d692adf1` là draft nghiên cứu. [QA #18](https://github.com/MMSsy596/Solar_Master_Chef/pull/18) + [QA hậu kiểm #25](https://github.com/MMSsy596/Solar_Master_Chef/pull/25) đã merge dưới dạng **báo cáo tài liệu**. Research labels: **6 blocked** (#03/#04/#08/#20/#25/#27), 24 needs_review; #07 tuy RV vẫn QA HOLD; **30/30 HOLD phát hành, 0 verified, 0 published**. 7 URL #05/#08/#09/#15/#16/#18/#21 có `INDEX_FULL_TEXT_AVAILABLE` trong QA #25 nhưng 7/7 mở URL trực tiếp vẫn lỗi công cụ; không coi đã xác thực HTTP/direct. Quyền dùng lại ảnh/văn bản gốc cả 30 nguồn chưa có chứng cứ; danh mục nguồn JSON giữ `rightsStatus:unknown`, không chép ảnh/bài. AGY chỉ từng tự mở 3 primary mới A03/A04/A07 và tra index A08 ở snapshot trước; không tự nhận kiểm toàn bộ 30 hôm nay.

## 1. Source register — đúng 30 primary URL và sourceId JSON

Mã `src-recipe-NN` trong [PR JSON #30](https://github.com/MMSsy596/Solar_Master_Chef/pull/30) là **pointer nguồn**, không là quyền ảnh/văn bản, verified recipe hay bằng chứng nhãn SKU. `BL`=research blocked; `RV`=needs_review; mọi hàng `HOLD` QA. Tác giả/ngày và biến thể chi tiết tra hồ sơ A/B/C; publication date #14 còn bất định. Không ghép comparator vào primary.

| # / sourceId | Primary URL, đúng biến thể | Nguồn/QA |
|---|---|---|
| 01 `src-recipe-01` | [DMX trứng gà luộc](https://www.dienmayxanh.com/vao-bep/cach-luoc-trung-ga-ngon-dung-thoi-gian-va-nhiet-do-de-boc-vo-23630) | A RV |
| 02 `src-recipe-02` | [DMX bánh mì ốp la](https://www.dienmayxanh.com/vao-bep/cach-lam-banh-mi-trung-op-la-ngon-an-sang-kieu-moi-day-du-23491) | A RV |
| 03 `src-recipe-03` | [FPT Shop cháo thịt bằm KHÔNG trứng](https://fptshop.com.vn/tin-tuc/dien-may/chao-thit-bam-175432) | A BL: suất/cồn |
| 04 `src-recipe-04` | [DMX cháo ức gà nồi cơm điện](https://www.dienmayxanh.com/vao-bep/cach-nau-chao-ga-bang-noi-com-dien-00489) | A BL: an toàn |
| 05 `src-recipe-05` | [DMX mì xào cải bẹ xanh, cách 1](https://www.dienmayxanh.com/vao-bep/2-cach-lam-mi-xao-rau-cai-thanh-dam-ngon-ngot-don-gian-doi-vi-08327) | A RV; QA index-only; QA #25 thấy title hiện '3 cách' dù slug '2-cach' |
| 06 `src-recipe-06` | [DMX cơm chiên trứng](https://www.dienmayxanh.com/vao-bep/com-chien-trung-cuc-ngon-cho-mua-mua-00365) | A RV |
| 07 `src-recipe-07` | [DMX xôi hoa cau ba nguyên liệu](https://www.dienmayxanh.com/vao-bep/cach-do-xoi-hoa-cau-xoi-do-xanh-deo-ngon-chi-3-nguyen-lieu-22704) | A RV + QA HOLD |
| 08 `src-recipe-08` | [Cookpad khoai hấp độc lập 7594007](https://cookpad.com/vn/cong-thuc/7594007) | A BL; QA index-only |
| 09 `src-recipe-09` | [DMX trứng cà chua, cách 1](https://www.dienmayxanh.com/vao-bep/3-cach-lam-trung-chien-ca-chua-kim-chi-va-rau-cu-cuc-ngon-don-04218) | A RV; QA index-only; gà HOẶC vịt |
| 10 `src-recipe-10` | [DMX đậu hũ chiên sẵn sốt cà, cách 1](https://www.dienmayxanh.com/vao-bep/cach-lam-dau-hu-sot-ca-chua-chay-don-gian-de-lam-cho-bua-com-10227) | A RV; đậu CHIÊN mua sẵn |
| 11 `src-recipe-11` | [DMX thịt kho trứng không nước dừa](https://www.dienmayxanh.com/vao-bep/cach-lam-thit-kho-trung-khong-can-nuoc-dua-van-ngon-dam-da-10107) | B RV |
| 12 `src-recipe-12` | [DMX cá basa kho tộ](https://www.dienmayxanh.com/vao-bep/cach-nau-ca-kho-to-mien-tay-man-ngot-dam-da-ngon-chuan-bai-22786) | B RV; basa ≠ lóc |
| 13 `src-recipe-13` | [VnExpress gà rang gừng](https://vnexpress.net/doi-song-cooking-ga-rang-gung-mon-don-gian-nhung-hao-com-4298434.html) | B RV |
| 14 `src-recipe-14` | [YummyDay ba chỉ xào sả ớt](https://yummyday.vn/thit-lon-xao-sa-ot-457) | B RV; trang hiển thị/cập nhật 09/05/2025, ngày xuất bản gốc unknown, snippet 08/08/2026 không xác nhận |
| 15 `src-recipe-15` | [Kamereo canh rau ngót thịt bằm](https://kamereo.vn/blog/vi/canh-rau-ngot-thit-bam/) | B RV; QA index-only; phân biệt cách không xào/xào |
| 16 `src-recipe-16` | [DMX canh bí đỏ thịt bằm, cách 1](https://www.dienmayxanh.com/vao-bep/cach-nau-canh-bi-do-thit-bam-ngon-ngot-hap-dan-cho-bua-com-10185) | B RV; QA index-only, cập nhật hiển thị 28/09/2023 |
| 17 `src-recipe-17` | [VnExpress canh chua cá lóc](https://vnexpress.net/doi-song-cooking-canh-chua-ca-loc-4597804.html) | B RV |
| 18 `src-recipe-18` | [Kingfoodmart rau muống luộc](https://kingfoodmart.com/bai-viet/cach-luoc-rau-muong-gion-ngon-khong-tham) | B RV; QA index-only |
| 19 `src-recipe-19` | [DMX cải ngọt xào tỏi, cách 2](https://www.dienmayxanh.com/vao-bep/cach-lam-cai-ngot-xao-toi-thom-ngon-dan-da-cho-bua-com-gia-08889) | B RV; cải ngọt ≠ cải bẹ xanh |
| 20 `src-recipe-20` | [VnExpress tôm bạc rim mặn ngọt](https://vnexpress.net/cach-lam-tom-rim-man-ngot-4400373.html) | B BL: loài, đầu/vỏ, suất |
| 21 `src-recipe-21` | [DMX mồng tơi tôm tươi](https://www.dienmayxanh.com/vao-bep/cach-nau-canh-mong-toi-nau-tom-tuoi-thanh-mat-sieu-don-gian-09728) | C RV; QA index-only, Facebook source rights layer |
| 22 `src-recipe-22` | [Gofood gỏi cuốn tôm thịt, biến thể 1](https://gofood.vn/tin-tuc/cach-lam-goi-cuon-tom-thit.html) | C RV |
| 23 `src-recipe-23` | [VnExpress cơm gà Hội An](https://vnexpress.net/doi-song-cooking-com-ga-hoi-an-4298407.html) | C RV; một gà nguyên input |
| 24 `src-recipe-24` | [VnExpress bún thịt xào](https://vnexpress.net/doi-song-cooking-bun-thit-xao-4630855.html) | C RV; nạc dăm khác ba chỉ |
| 25 `src-recipe-25` | [VnExpress bún đậu Hà Nội](https://vnexpress.net/doi-song-cooking-bun-dau-mam-tom-ha-noi-4886948.html) | C BL: mắm tôm/SKU/an toàn |
| 26 `src-recipe-26` | [DMX đậu phụ chiên sả, cách 1](https://www.dienmayxanh.com/vao-bep/2-cach-lam-dau-hu-chien-sa-ot-va-chien-trung-muoi-thom-ngon-01930) | C RV; mua đậu trắng, chiên thành output |
| 27 `src-recipe-27` | [DMX sữa chua hoa quả](https://www.dienmayxanh.com/vao-bep/cach-lam-sua-chua-dam-hoa-qua-thom-ngon-mat-lanh-cho-ngay-he-17696) | C BL: serving/fruit yield |
| 28 `src-recipe-28` | [VnExpress chè đỗ đãi](https://vnexpress.net/doi-song-cooking-che-do-dai-ha-noi-nau-theo-loi-xua-4765240.html) | C RV; đậu xanh nguyên vỏ |
| 29 `src-recipe-29` | [DMX sinh tố chuối, cách 1](https://www.dienmayxanh.com/vao-bep/sinh-to-chuoi-bo-duong-dep-da-01006) | C RV; đồ uống optional |
| 30 `src-recipe-30` | [HLstar nước chanh, biến thể 1](https://giadunghlstar.vn/blogs/kien-thuc/10-cong-thuc-lam-nuoc-ep-chanh-don-gian-tai-nha) | C RV; đồ uống optional, chanh loài chưa rõ |

**Comparator register (không trộn nguồn/định lượng):** A03 [Tiki cháo cà rốt](https://tiki.vn/blog/cach-nau-chao-thit-bam/) và [DMX cháo thịt có trứng CŨ](https://www.dienmayxanh.com/vao-bep/cach-nau-chao-thit-bam-trung-ga-don-gian-thom-ngon-ho-tro-12649); A04 [DMX cháo gà nguyên con/gỏi CŨ](https://www.dienmayxanh.com/vao-bep/cach-nau-chao-ga-nguyen-con-ngot-mem-thit-khong-bi-bo-chao-23568); A07 [Điện máy Chợ Lớn dùng 200 g đậu comparator](https://dienmaycholon.com/mon-ngon/cach-nau-xoi-dau-xanh-bang-cho), [BlueStone lá dứa/cốt dừa CŨ](https://www.bluestone.com.vn/blogs/vao-bep/xoi-dau-xanh-bang-noi-com-dien); A08 [DMX mẹo hấp](https://www.dienmayxanh.com/vao-bep/bo-tui-cac-meo-hap-khoai-lang-ngon-ngot-va-van-giu-duoc-chat-11124), [VnExpress mẹo](https://vnexpress.net/doi-song-cooking-ba-dieu-can-nho-khi-hap-khoai-lang-4681259.html), [DMX khoai sấy — món KHÁC](https://www.dienmayxanh.com/vao-bep/2-cach-lam-khoai-lang-say-deo-cuc-ngon-va-an-toan-tai-nha-01551); B15 [VnExpress canh rau ngót comparator](https://vnexpress.net/doi-song-cooking-hai-kieu-nau-canh-rau-ngot-4473606.html); B18 [VnExpress rau muống cuốn comparator](https://vnexpress.net/doi-song-cooking-luoc-rau-muong-cuon-kieu-ha-noi-xua-4690738.html); C22 [DMX gỏi cuốn comparator](https://www.dienmayxanh.com/vao-bep/mach-ban-cach-lam-goi-cuon-tom-thit-thom-ngon-cho-ngay-tet-00439); C25 [VietNamNet bún đậu comparator](https://vietnamnet.vn/cach-lam-bun-dau-mam-tom-chuan-vi-don-gian-tai-nha-2266902.html). Các link comparator không có sourceId primary, không dùng để lấp suất, gram hay quyền của biến thể chính.

## 2. Source → ingredient inputs; 7 JSON identities chỉ là partial coverage

Các hàng ghi `matched` chỉ những input có record ở [draft JSON #30](https://github.com/MMSsy596/Solar_Master_Chef/pull/30); không có nghĩa recipe đầy đủ. ID khác trong bảng là đề xuất research. `input` ≠ `derived` output, cũng không gắn mốc cân/khối lượng mua khi nguồn thiếu. Quy tắc: SKU chưa được xác thực không tự tạo SKU; dị ứng dương chưa là âm tính an toàn; status nguồn JSON rights unknown. **Bảng 30 dòng này và coverage matrix chi tiết trên PR #30** là bàn giao cho reviewer.

| # | JSON matched input (nếu có); nguyên liệu khác trong dossier | Unresolved identity / quantity / provenance / owner |
|---|---|---|
| 01 | `egg-chicken-raw` 10 quả; trứng luộc là output; muối, chanh | Không coi 10 quả = 10 suất; muối 1 tbsp bảng/1 tsp bước; cỡ và loài chanh; A |
| 02 | `egg-chicken-raw`, `tomato-fresh-raw`; bánh mì, khoai tây, tỏi, cà rốt/hành, dầu hào/nước tương | Bánh mì ổ/SKU/g unknown; cà rốt ở bước thiếu lượng, gia vị nhãn allergens; A |
| 03 | `rice-regular-dry` 100 g; thịt bằm 150 g, nước 500 ml, hành tây, dầu mè/tương/rượu | **Không có trứng/nếp ở nguồn mới**; thịt vai HOẶC thăn chưa chốt cut, hành 1/2 củ vs 50 g, số suất và rượu; BL A/Owner |
| 04 | chưa match; ức gà 50 g, gạo 100 g loại ?, nấm hương 5 g, xà lách 3 lá, gừng 3 lát | Không dùng generic gà hay gà nguyên con; ức bone/skin form, nước/dầu/bột ngô thiếu lượng, 2 phút không chứng minh 74°C; BL A/QA |
| 05 | chưa match; mì ăn liền 2 gói + cải bẹ xanh 400 g, hành tím, dầu hào | SKU/pack weight/allergen chưa có; dầu mì 2 gói HOẶC dầu ăn 2 tbsp, không cộng cả hai; cải bẹ xanh≠cải ngọt, index-only; A/QA |
| 06 | `egg-chicken-raw` 2 quả; cơm nguội 3 chén, hành/mắm/dầu | `rice-cooked` ≠ dry rice; chén→g và lịch sử bảo quản cơm unknown; A/QA |
| 07 | `rice-glutinous-dry` 500 g; đậu xanh 150 g, muối 1 tsp | Chọn đậu nguyên có vỏ để đãi HOẶC mua cà vỏ, không coi cùng yield; không nhập 200 g comparator/cốt dừa; QA HOLD hai lần hấp; A/QA |
| 08 | chưa match; khoai lang sống vài củ + nước hấp; khoai hấp derived | Cookpad 5 phần không có số củ/g/as-purchased/edible; không lấy khối lượng khoai sấy, index-only; BL A |
| 09 | `egg-chicken-raw` là 1 option, `tomato-fresh-raw` generic; hoặc trứng vịt, cà lớn 100 g + cà bi 100 g | Phải chọn trứng gà HOẶC vịt, không gộp hai loại cà vô điều kiện; nhóm gia vị 10 g chưa chia, nấu trứng/safety, index-only; A/QA |
| 10 | `tomato-fresh-raw` cà tươi 2 quả; đậu phụ **chiên sẵn mua** 3 miếng | `tofu-fried` SKU/form/kích cỡ chưa chốt, không tự mua trắng rồi chiên; MSG bảng/bước khác; A/QA |
| 11 | `egg-chicken-raw`; thịt heo 500 g và gia vị | Pork cut chưa xác nhận, không gán `pork-belly-raw` từ gợi ý mua; nước ngập, gia vị lệch; B/QA |
| 12 | chưa match; basa cắt khúc có xương 800 g, nước dừa | `fish-basa-bone-in-raw` khác cá lóc; stage trước/sau mổ, dừa trái→ml không quy; B/QA |
| 13 | `ginger-fresh`; gà có xương 800–900 g | `chicken-bone-in-cut-raw` chưa chốt cắt và stage, gừng băm/sợi cùng input, hạt nêm bảng/bước lệch; B/QA |
| 14 | `lemongrass-fresh`; thịt ba chỉ 300–400 g, ớt/hành/tỏi/dầu hào | Pork retail cut/stage chưa chốt; muỗng unknown size và dầu hào phải có nhãn SKU; metadata ngày gốc unknown; B/QA |
| 15 | chưa match; rau ngót 200 g, thịt heo bằm 150 g, hành tím | Rau đã tuốt? gia vị rất cao ở cách không xào cần review, không lấy lượng cách xào; label SKU, index-only; B/QA |
| 16 | chưa match; bí 500 g, thịt heo bằm có mỡ 200 g | `pumpkin-whole-raw` HOẶC `pumpkin-flesh-raw` stage, hai lần 1 tbsp hạt nêm bất thường ở cách 1, không ghép cách 2; B/QA |
| 17 | `tomato-fresh-raw` generic; cá lóc cắt xương 400 g, dọc mùng, giá, đậu bắp, me, dứa | Lóc ≠ basa; 'bạc hà' cọng dọc mùng ≠ mint leaf; me/dứa piece→edible g và sơ chế chưa chốt; B/QA |
| 18 | chưa match; rau muống 500 g, gia vị, nước luộc | Nhặt sau dòng 500 g, cân edible unknown; nước ml và nồng độ gia vị unknown; index-only; B/QA |
| 19 | chưa match; cải ngọt 500 g, tỏi 5 tép, dầu hào | Cải ngọt≠cải bẹ xanh; g/tép, cắt gốc, oil/SKU không có; B/QA |
| 20 | chưa match; tôm bạc 500 g, hành/tỏi, dầu | Species, đầu/vỏ, stage cân, suất, muỗng đều missing; KHÔNG gán tôm nguyên generic; BL B |
| 21 | chưa match; tôm tươi 4 con và mồng tơi 200 g, hành ngò | Tôm con→g/head/shell, edible output từ tôm mua, ướp 15 phút trái headline, high seasoning, Facebook rights/index-only; C/QA |
| 22 | chưa match; heo 300 g, tôm 300 g, bún tươi 200 g, bánh tráng 10 lá, rau/nước chấm | Form pork/shrimp chưa chốt, cooked outputs không double buy, 10 lá ≠ 10 suất, sauce tsp/reviewer; C/QA |
| 23 | `rice-regular-dry` 200 g + `rice-glutinous-dry` một nắm; **một gà nguyên con** 1.5–1.6 kg | Gà→thịt xé + nước luộc derived cùng con, không thêm giỏ; g/nắm, edible/bone yield/water unknown; C/QA |
| 24 | `lemongrass-fresh` nếu cùng dạng mua; nạc dăm 500 g, bún/giá/dầu hào | Nạc dăm khác ba chỉ/nạc vai, bún missing amount, dầu hào là input gốc cần nhãn; C/QA |
| 25 | chưa match; đậu trắng 8 bìa→chiên; bún đồng xu 800 g, chân giò bỏ xương 400 g, chả cốm 300 g, mắm tôm | `tofu-plain` không mặc định mua `tofu-fried`; 2 tbsp mắm chỉ ở bước, không quy g/ml; shrimp paste SKU/safety BLOCKED, không cho dầu nóng/rượu chứng minh khử khuẩn; C/QA |
| 26 | `lemongrass-fresh`; đậu trắng 4 miếng, dầu 100 ml cấp chảo | Đậu chiên derived từ đậu trắng, không double shopping; g/miếng/dầu hấp thu unknown; C/QA |
| 27 | chưa match; sữa chua **có đường** 1 hộp + nhiều quả, sữa đặc, siro, hạt é HOẶC chia | Phải có `yogurt-dairy-sweetened` SKU, edible fruit mass, chốt 1 suất bất hợp lý; BL C/QA |
| 28 | `mung-bean-whole-dry` 200 g, đường 200 g; vỏ đãi output | Whole bean khác split; đường subtype, nước tỷ lệ 1:3/1:4 chưa có thứ nguyên ml; C/QA |
| 29 | chưa match; chuối 2 quả, sữa tươi không đường 100 ml, sữa đặc, đường, đá | Chuối g ruột và dairy SKU chưa chốt; đồ uống optional không auto shopping; C/QA |
| 30 | chưa match; chanh 2 quả chưa rõ loài, nước 200 ml, đường HOẶC mật ong | `citrus-identity-unknown` research-only, không là catalog ID; không đồng nhất lime/lemon hay tự ép được 50 ml, số suất thiếu, optional; C/QA |

## 3. Identity collision và chuyển vào JSON v1

41 ID trong [dictionary v3](ingredient-dictionary-proposal.md) còn là ứng viên; **chỉ 7 input identity đã tạo trong JSON PR #30**, không phải 7 món hay coverage đầy đủ. Các tên cần chọn/research thêm: trứng vịt; ức gà raw bone/skin, gà nguyên, gà chặt xương; nạc dăm và ba chỉ/nguyên cut; thịt bằm cut; cá basa/lóc có xương; cải bẹ xanh; mì/SKU; đậu xanh cà; bí nguyên hay flesh; tôm bạc đầu/vỏ/stage/loài; bún đồng xu; sữa chua có đường; mắm tôm; dầu hào/nước mắm/nước tương/hạt nêm đúng nhãn; chanh lime/lemon chưa biết. Tên `*-unknown` trong research **KHÔNG chuyển thành canonical inventory**.

- Schema v1 yêu cầu `form` mua rõ phạm vi, optional `skuId` chỉ khi có SKU thật. `purchaseGroupId` không phải quyền thay thế, không được dùng để trừ chung raw/cooked. `allergenStatus:'unknown'` + known positive hazards không cho phép lọc như allergen-free; `allergenClearance` cần evidence theo từng dị nguyên và scope đúng ingredient/form/SKU/label, không suy từ trang recipe. Các hàng chưa rõ nhãn sản phẩm để trống SKU, không tạo evidence giả.
- `edibleYield:{kind:'unknown'}` là mặc định đúng khi chưa có chứng cứ. Known yield phải có basis đúng từ form mua tới phần sống ăn được, stage, method, nguồn và review. V1 chỉ lưu metadata, **không tự convert mua→thịt xé, gạo→cơm, tôm nguyên→peeled hay trứng sống→luộc**. `g↔kg`, `ml↔l` cùng chiều được; `piece/pack/con/bó/miếng/chén/muỗng→g`, g↔ml và raw→cooked chặn thiếu factor.
- Input/derived: #10 mua đậu chiên sẵn, #25/#26 mua đậu trắng và tự chiên; #23 mua một gà nguyên, thịt xé/nước dùng là output; #01 trứng sống→luộc; #28 đậu nguyên→đã đãi. Không mua output song song. Exclusive OR như trứng gà/vịt (#09), đậu nguyên/cà (#07), đường/mật ong (#30), hạt é/chia (#27) cần chọn một hoặc giữ Markdown; v1 không có choice group.
- Quan hệ stage/SKU/rights chưa đủ ở 23 ID đầu, tổng cộng 30 recipe chưa có bộ ID/servings/amounts/an toàn/quyền đầy đủ. Nguồn #25 mắm tôm và #04 gà sống BLOCKED, #07 QA HOLD; không tự đánh `verified`. [Bảng 30 dòng trên PR #30](https://github.com/MMSsy596/Solar_Master_Chef/pull/30) nêu matched 7 IDs và từng missing/reviewer.

## 4. Gating / thực tế kiểm thử

**Thực tế:** 30 source pointers ở PR #30 chỉ gồm URL/title và `rightsStatus:unknown`; AGY không tải ảnh và không tự xác minh cả 30 trong phiên này. QA hậu kiểm #25 thử bảy URL trực tiếp vẫn lỗi công cụ và dùng index chi tiết, cần thiết bị/trình duyệt độc lập; source-rights 30/30 chưa xác nhận. Exact-head CI PR #30 [35525413284](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35525413284) success với 26 test hiện có, build và `validate:content` (7 ingredient/0 recipes/30 sources), **không chạy cook-test, SKU label check hay license audit**. Nguồn safety Hoa Kỳ trong [QA báo cáo](https://github.com/MMSsy596/Solar_Master_Chef/blob/main/docs/qa/recipe-source-audit.md) dùng để tham khảo an toàn, không dùng để tạo quantity/giấy phép hay khẳng định mọi nhiệt độ đã đạt.

**Giao việc:** Research A xử lý #03/#04/#07/#08 và QA #05/#09, Research B xử lý #12/#14/#15/#16/#18/#20, Research C xử lý #21/#22/#23/#25/#27/#29/#30; QA Issue #12 kiểm độc lập nguồn/rights/safety/SKU; maintainer review AGY PR #5 + #30, giải quyết ownership và merge sau acceptance. AGY tiếp tục bổ sung từng batch canonical chỉ khi có danh tính/sources/SKU đáng tin, không tự sửa schema hay hồ sơ A/B/C hoặc tự merge/đưa sản phẩm công khai.

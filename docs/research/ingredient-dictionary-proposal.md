# T03 / AGY — Từ điển nguyên liệu: 41 ứng viên, schema v1 và batch JSON đầu tiên

**Cập nhật:** 2026-09-21 (Asia/Bangkok). **Owner:** AGY. **Issue:** [#3](https://github.com/MMSsy596/Solar_Master_Chef/issues/3). **Trạng thái tài liệu:** RESEARCH DRAFT; không mặc định cả 41 ID đã chuẩn hóa hay 30 món đã có dữ liệu dùng được. Bản [v2 trước T02](https://github.com/MMSsy596/Solar_Master_Chef/blob/519746dc49249565b209523d25bd463c7c7bf7b9/docs/research/ingredient-dictionary-proposal.md) là snapshot lịch sử, không còn dùng nhận định 'T02 chưa merge'. Dùng [crosswalk](ingredient-source-crosswalk.md) cho đúng 30 nguồn A/B/C và [access audit](source-access-audit.md) cho độ tin cậy từng lượt.

**Nguồn sự thật mới:** T02 schema v1 đã được Owner chấp thuận và merge ở [PR #19](https://github.com/MMSsy596/Solar_Master_Chef/pull/19), merge SHA `31bdd3f6076e829f3bf74daa3610f9a8ef5e1ec1`; `main` work package tại `ac4b99760ddc511005d4ca5a3adf989f83c86e46`. [Draft JSON T03 #30](https://github.com/MMSsy596/Solar_Master_Chef/pull/30), nhánh `data/T03-catalog-batch-01`, HEAD `888f6eb45a9f109b6f1066b2c50cfac16aac14e8` tách khỏi PR #5: mới **7 input identities + 30 URL source pointers**, chưa merge hoặc qua duyệt nghiệp vụ. Exact-head CI [35525413284](https://github.com/MMSsy596/Solar_Master_Chef/actions/runs/35525413284) success, 26/26 synthetic tests và build validator báo 7 ingredient / 0 recipe / 30 source structurally valid. Không hiểu con số này là chứng nhận nguồn, SKU, dinh dưỡng, safety, rights hay recipes.

## 1. Hợp đồng danh tính/alias/form theo schema v1 đã merge

- Canonical ID lowercase ASCII kebab-case, tên hiển thị và aliases theo đúng thực phẩm, loài, cut, trạng thái và dạng mua. Một tên giống không chứng minh thay thế: heo/lợn chỉ đồng nghĩa khi cùng cut/form; ba chỉ ≠ nạc vai ≠ nạc dăm/thịt xay; basa ≠ lóc; cải bẹ xanh ≠ cải ngọt; tôm nguyên đầu/vỏ ≠ bỏ đầu ≠ bóc thịt; gạo tẻ khô ≠ cơm chín; đậu trắng ≠ chiên sẵn; sữa chua có đường ≠ không đường; cà chua tươi ≠ sốt cà. Trứng gà HOẶC vịt không là alias. 'Bạc hà' trong canh chua là thân dọc mùng theo ngữ cảnh, **không tạo alias global** với lá mint. Chanh #30 chưa xác định loài; không mặc định lime/lemon.
- V1 `Ingredient.form` bắt buộc là dạng nguyên liệu mua đúng identity; optional `skuId` chỉ có nếu có SKU cụ thể thật. `purchaseGroupId=self` trong batch đầu nhằm không tự trộn hàng, **không cấp phép đổi đơn vị hoặc trừ chung tồn**. Unknown SKU hay cut không biến thành item production có đuôi `-unknown`; giữ câu hỏi và đưa lên reviewer. `InventoryLot.form` phải khớp form của Ingredient, không chứng minh một output derived có thể dùng từ input.
- `edibleYield:{kind:'unknown'}` là biểu diễn hợp lệ, không thay bằng 0 hoặc 1. Nhánh `known` chỉ khi có tỷ lệ thực từ nguồn, `basis` mua→ăn được đúng form/stage, phương pháp, source IDs và review. T02 không có engine quy đổi form; không đổi raw→cooked bằng tỷ lệ edible yield `(0,1]`, vì hấp thu/hao nước thay đổi khối lượng. Không đoán g/tép, piece→g, bó→g, hộp→g, g↔ml hay lượng dầu ăn đã hấp thu. Duy nhất g↔kg và ml↔l trong cùng thứ nguyên được engine v1 nhận; `piece` và `pack` chỉ theo identity, không tự ra g.
- Phân biệt **purchased input**, **derived output** và nguyên liệu tồn sẵn. Trứng sống→trứng luộc (#01); một gà nguyên con→thịt xé/nước dùng (#23); đậu trắng→đậu chiên (#25/#26), trong khi #10 mua đậu chiên sẵn. Không tạo hai purchase lines hoặc double allocation cho cùng chế biến. Derived transformation chưa được duyệt trong v1 => không auto convert.
- `allergenTags` là các nguy cơ dương đã biết từ danh tính (egg/soy/milk/wheat/fish/crustacean khi thực phẩm đúng loại), không phải danh sách đầy đủ dị nguyên và không là phép chứng minh âm tính. `allergenStatus:'unknown'` cho 7 bản ghi đầu. `allergenClearance` cần evidence từng dị nguyên, form + exact SKU + reviewer, và không được tạo từ URL recipe hay tên nguyên liệu chung. Với mọi exclusion thiếu clearance đúng scope, strict filter fail closed. Chưa có **bất kỳ** nhãn SKU/safety clearance thật trong batch #30; `allergenTags:[]` tuyệt đối không được diễn giải là allergen-free.

## 2. Danh sách gốc 41 ID — tất cả là candidate trong research; chỉ 7 lên PR JSON nháp

`JSON#30` = có record ở PR #30 nhưng CHƯA merge/review danh tính; `HOLD` = cần chọn form/cut/SKU/loài hoặc nguồn; `derived` = đầu ra không mặc định mua thêm. Units dự kiến chỉ là đơn vị cùng thứ nguyên được schema cho phép, không là quy đổi tự động. Dấu hỏi và quyền safety/rights giữ unresolved.

| # | Candidate ID | Identity/form và vấn đề riêng | Trạng thái |
|---:|---|---|---|
| 01 | `egg-chicken-raw` | Trứng gà nguyên vỏ sống, không gán size hay g/quả; hazard egg | JSON#30, piece-only |
| 02 | `egg-chicken-boiled` | Trứng luộc là derived của #01; không mua thêm mặc định | derived HOLD |
| 03 | `bread-wheat-baguette` | Bánh mì ổ lúa mì, chưa có nhãn/cỡ và g/ổ | HOLD SKU |
| 04 | `rice-regular-dry` | Gạo tẻ khô, khác cơm chín và nếp; #04 cháo chưa xác định gạo | JSON#30, g/kg |
| 05 | `rice-cooked` | Cơm chín, nguồn tồn #06 cần lịch sử làm lạnh; chén→g unknown | HOLD derived/storage |
| 06 | `rice-glutinous-dry` | Gạo nếp khô, khác gạo tẻ; #07/#23 | JSON#30, g/kg |
| 07 | `mung-bean-whole-dry` | Đậu xanh nguyên hạt còn vỏ khô #28, khác loại cà vỏ | JSON#30, g/kg |
| 08 | `mung-bean-split-dry` | Đậu xanh đã cà vỏ; #07 cần chọn đầu vào thay vì gộp | HOLD alternative/yield |
| 09 | `sweet-potato-raw` | Khoai lang tươi nguyên củ, #08 thiếu g/cỡ và yield | HOLD stage/quantity |
| 10 | `sweet-potato-steamed` | Khoai lang hấp, derived, không gộp raw | derived HOLD |
| 11 | `tomato-fresh-raw` | Cà tươi nguyên quả, loại chung; #09 quả lớn và cà bi cần line-specific | JSON#30, g/kg |
| 12 | `tomato-sauce` | Sốt cà chế biến/SKU khác cà tươi #10 | fixture distinction HOLD |
| 13 | `tofu-plain` | Đậu phụ trắng chưa chiên, loại mềm/cứng/kích thước chưa chốt | HOLD form/SKU |
| 14 | `tofu-fried` | #10 mua chiên sẵn, #25/#26 là output khi tự chiên; không double-buy | HOLD form/SKU/derived |
| 15 | `pork-belly-raw` | Ba chỉ heo/lợn #14, retail cut/bone/stage chưa chứng thực | HOLD purchase form |
| 16 | `pork-shoulder-raw` | Nạc vai, không gộp ba chỉ/nạc dăm; #03 còn chọn vai HOẶC thăn | HOLD cut choice |
| 17 | `pork-minced-raw` | Thịt heo bằm, cut chưa chốt; #03/#15 không đủ generic substitution | HOLD cut |
| 18 | `chicken-meat-raw` | Generic thịt gà không đủ mô tả #04 ức hay #23 nguyên con | HOLD generic |
| 19 | `chicken-shredded-cooked` | Thịt gà chín xé derived từ #23, không mua thêm | derived HOLD |
| 20 | `ginger-fresh` | Gừng củ tươi, băm/sợi/lát chỉ preparation, chưa chốt đã sơ chế | JSON#30, g/kg |
| 21 | `lemongrass-fresh` | Sả cây tươi, phần thân dùng/trọng lượng sau cắt chưa rõ | JSON#30, g/kg |
| 22 | `rau-ngot-fresh` | Rau ngót tươi #15, trước/sau tuốt lá chưa xác định | HOLD weight stage |
| 23 | `pumpkin-whole-raw` | Bí nguyên vỏ/hạt #16 chỉ khi cân gồm vỏ/hạt | HOLD source stage |
| 24 | `pumpkin-flesh-raw` | Bí đã bỏ vỏ/hạt, có thể mua riêng hoặc derived | HOLD form/derived |
| 25 | `water-spinach-fresh` | Rau muống #18, trước/sau nhặt chưa chốt | HOLD weight stage |
| 26 | `choy-sum-fresh` | Cải ngọt #19, không gộp cải bẹ xanh #05 | HOLD source form |
| 27 | `garlic-fresh` | Tỏi củ/tép, chưa có g/tép | HOLD piece |
| 28 | `shrimp-whole-shell-on-raw` | Tôm sống nguyên vỏ chỉ khi xác minh loài/đầu/vỏ; KHÔNG gán #20 | HOLD species/form |
| 29 | `shrimp-peeled-raw` | Thịt tôm bóc sống, input mua riêng hoặc output sơ chế | HOLD form/derived |
| 30 | `shrimp-peeled-cooked` | Tôm bóc chín, output #21/#22 không mua hai lần | derived HOLD |
| 31 | `malabar-spinach-fresh` | Mồng tơi #21, cân trước/sau nhặt chưa xác định | HOLD weight stage |
| 32 | `rice-paper-dry` | Bánh tráng cuốn #22, 10 lá không bằng 10 suất, g/lá unknown | HOLD size/SKU |
| 33 | `rice-vermicelli-fresh` | Bún tươi #22/#24, chưa đồng nhất bún đồng xu #25 | HOLD type |
| 34 | `rice-vermicelli-dry` | Bún khô khác bún tươi, chưa gắn #22/#24 | fixture distinction HOLD |
| 35 | `fermented-shrimp-paste` | Mắm tôm #25, SKU/quy trình/an toàn và nhãn dị ứng BLOCKED | HOLD safety/SKU |
| 36 | `yogurt-dairy-plain` | Sữa chua chưa chốt đường, KHÁC loại có đường #27 | HOLD subtype/SKU |
| 37 | `banana-fresh` | Chuối tươi #29, giống/cỡ/vỏ và phần ăn được chưa có | HOLD yield |
| 38 | `lime-fresh` | Chanh xanh khi đúng loài, KHÔNG tự dùng cho #30 | HOLD species |
| 39 | `lemon-fresh` | Chanh vàng khác lime, #30 chưa xác nhận | HOLD species |
| 40 | `sugar-white-granulated` | Đường cát trắng chỉ nếu nguồn đúng subtype, không gộp phèn/vàng | HOLD subtype |
| 41 | `water-potable` | Nước sạch nấu/uống, không tự coi broth/đá hay retail shopping | HOLD resource |

**Chú ý:** Bảng này là 41 candidate lịch sử, không có nghĩa 34 còn lại đã phù hợp để nhập nguyên trạng. Số 7 JSON chỉ là phân đoạn input v1 có schema hợp lệ và source ID tồn tại, **không xác nhận đầu vào cho bất kỳ công thức đầy đủ nào**. 30 source pointers JSON không thay cho nhãn sản phẩm hay quyền tái sử dụng. Tên loại thực phẩm xác định nguy cơ dương không cho phép đánh dấu `allergenStatus:'known'` khi thiếu review.

## 3. Khoảng thiếu ngoài 41 candidate và xung đột từ 30 dossiers

Chưa chốt: `egg-duck-raw` (#09); `chicken-breast-raw` (#04, bone/skin form), `chicken-whole-bone-in-raw` (#23), `chicken-bone-in-cut-raw` (#13); mì ăn liền #05 cần SKU (không nhập ID research `*-unknown`); `mustard-greens-fresh` (#05, khác cải ngọt), nấm hương khô/xà lách/bột ngô (#04); cá basa cắt có xương (#12), cá lóc cắt có xương/dọc mùng (#17); `pork-lean-fatty-raw` nạc dăm (#24) và chân giò rút xương (#25); `rice-vermicelli-coin-fresh` (#25), `yogurt-dairy-sweetened` (#27), khoai tây/cà rốt/hành và hàng chục gia vị/nhãn SKU còn thiếu. `soy-sauce-product-unknown`, `oyster-sauce-product-unknown`, `seasoning-powder-product-unknown`, `citrus-identity-unknown` chỉ là tên ghi chú research, **không phát hành làm inventory items**.

- **Identity collisions:** #04 ức gà ≠ #23 gà nguyên con; #13 gà chặt xương khác thịt phi lê; #14 ba chỉ ≠ #24 nạc dăm; #12 basa ≠ #17 lóc; #05 cải bẹ xanh ≠ #19 cải ngọt; #07 nguyên hạt vs đậu cà; #10 tofu chiên sẵn vs #25/#26 tofu trắng và output chiên; #27 yogurt có đường vs loại plain. Chỉ thêm alias khi cùng species/cut/form; canonical name/alias collisions phải bị validator chặn.
- **Exclusive alternatives:** #09 trứng gà HOẶC vịt, #07 đậu nguyên HOẶC cà, #30 đường HOẶC mật ong, #27 hạt é HOẶC chia; schema Recipe v1 chưa có choice-group, giữ bản nháp Markdown và không tự mua cả hai. Đồ uống #29/#30 chỉ mua sau khi người dùng chọn.
- **Derived and purchased mass:** #23 một gà nguyên con sinh thịt xé/nước dùng, #25/#26 đậu trắng tự chiên, #01 luộc trứng, #28 đãi vỏ đậu; không dùng `purchaseGroupId` làm phép quy đổi/cấp phát. #20 tôm bạc thiếu loài/form/stage/count và servings; không gán generic tôm từ #21/#22.
- **Unknown amounts:** #03 thiếu suất, #04 thiếu lượng nước/dầu/bột ngô và an toàn, #08 thiếu g khoai, #20 thiếu suất/yield, #22 thiếu suất/rau, #25 mắm ghi ở bước và an toàn chưa chứng thực, #27 suất bất hợp lý. Không điền placeholder `1` suất, `0` gram hoặc dùng tỷ lệ nguồn khác để qua `Recipe` schema. Các món chưa đầy đủ tiếp tục Markdown.

## 4. Provenance, conversion và release gates

- [Crosswalk](ingredient-source-crosswalk.md) ghi chính xác 30 primary URL/biến thể; `content/sources.json` PR #30 tạo `src-recipe-01`…`src-recipe-30`, mỗi quyền dùng lại ảnh/văn bản `unknown`, không có ảnh hay hướng dẫn nguyên gốc. [QA #18](https://github.com/MMSsy596/Solar_Master_Chef/pull/18) và [#25](https://github.com/MMSsy596/Solar_Master_Chef/pull/25) là báo cáo tài liệu đã merge; bảy URL #05/#08/#09/#15/#16/#18/#21 vẫn index-only (QA retry direct-open thất bại), không được gọi full verified. AGY 20/09 trực tiếp đọc bài 03/04/07 và dùng index của 08; không độc lập đọc lại 26 URLs còn lại. Audit date và sample/source metadata không tự tạo nhãn SKU, kiểm định sản phẩm hay bản quyền.
- `g↔kg`, `ml↔l` tương thích trong thứ nguyên; `piece/bó/hộp/chén/con→g`, raw→cooked, edible ratio, g↔ml và calories còn unknown nếu thiếu provenance chính xác form, stage, source, review. `edibleYield:unknown` cho cả 7 JSON; positive egg tag không phải nhãn chứng minh clear dị nguyên còn lại. Không gắn `verified` cho recipe vì validator/content CI xanh.
- 30 hồ sơ ở HEAD nghiên cứu: **6 blocked** (#03/#04/#08/#20/#25/#27), **24 needs_review**, riêng #07 vẫn QA HOLD; toàn bộ **30 HOLD phát hành, 0 verified, 0 published**. QA Issue #12 còn mở. PR #5 và PR #30 đều draft/unmerged; chưa có T03 acceptance, toàn bộ 30 món thiếu ID/quantity/safety/rights ít nhất một phần. Owner/maintainer review data/rights/safety riêng và merge đúng quy trình; không tự deploy.

**Dấu mốc:** `researched` ≠ `source audited` ≠ `schema valid` ≠ `reviewed` ≠ `verified` ≠ `published`. Không tuyên bố từ điển T03 done khi mới có bảy input prelim và ba mươi source pointers.

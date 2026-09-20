# T03 / AGY — Đề xuất từ điển nguyên liệu v2 (chưa phải catalog)

**Ngày cập nhật:** 2026-09-20. **Owner:** AGY. **Issue:** [#3](https://github.com/MMSsy596/Solar_Master_Chef/issues/3). **Trạng thái:** RESEARCH DRAFT, chưa frozen ID/schema, chưa `verified`; **không dùng bảng này như JSON catalog đầu vào**. T01 đã merge qua PR #6; T02 chưa merge/frozen ở lần kiểm tra. Dùng [source-to-ingredient crosswalk v2](ingredient-source-crosswalk.md) làm **nguồn cập nhật đúng** cho 30 recipe từ A HEAD `fc4460e6`, B HEAD `92003e5e`, C HEAD `606f68d5`; dùng [access audit v2](source-access-audit.md) để phân biệt lượt AGY và QA. Tài liệu v1 trước đây dùng biến thể cháo thịt có trứng, cháo gà nguyên con, xôi lá dứa và chỉ mẹo hấp khoai: **bốn mapping đó không còn áp dụng**.

## 1. Identity, alias và invariant chuẩn hóa

- ID ứng viên lowercase ASCII `kebab-case`, bất biến **sau khi được review**. Không mặc định tên Việt tương đồng là cùng nguyên liệu. Alias đồng nhất chỉ khi cùng thực phẩm + phần cắt + dạng mua + trạng thái; `thịt heo` và `thịt lợn` chỉ đồng nghĩa cho **cùng cut/form**. Không gộp ba chỉ với nạc vai/nạc dăm/thịt xay; cá basa với cá lóc; cà chua với sốt cà; gạo khô với cơm; cải bẹ xanh với cải ngọt; đậu xanh nguyên còn vỏ với cà vỏ; tôm đầu/vỏ/loài khác nhau. `bạc hà` ở món canh chua là **cọng dọc mùng theo ngữ cảnh**, không alias toàn cục với mint leaf. Chanh không xác định loài thì giữ unresolved, không tự coi lime=lemon.
- Phân biệt **purchasable input**, nguyên liệu có sẵn trong tồn kho, và **derived output** (trứng luộc từ trứng sống, thịt xé/nước luộc từ gà nguyên, đậu trắng chiên tại bếp). Output được phép là hàng mua nếu người dùng thực sự mua riêng, nhưng một recipe không tự tạo **hai nhu cầu mua** cho cùng quá trình chế biến; nếu T02 thiếu quan hệ derived/yield hãy giữ blocked và đề nghị ADR.
- `purchaseGroupId=self` trong bảng v1 là **placeholder tránh tự gộp**, không phải nhóm mua đã được review. Chỉ gộp nếu SKU, trạng thái, đơn vị và phép thay thế được duyệt. Nguyên liệu chưa rõ form hay SKU không được tạo một ID `*-unknown` như production inventory. Dị ứng sơ bộ từ **tên thực phẩm** khác đánh giá nhãn thực tế; không có flag không có nghĩa an toàn cho người dị ứng.
- `g,kg` cho cùng loại mass và `ml,l` cho cùng thể tích là định hướng units; `piece`, `pack`, `bó`, `chén`, `muỗng` chỉ khi T02 và nguồn/nhãn quy cách cho phép. Không suy `piece→g`, `bó→g`, `raw→cooked`, `g→ml`, vỏ→ruột, cá có xương→phi lê, tôm nguyên→tôm bóc, 100 ml dầu chảo→100 ml hấp thu. `unknown` khác `0`. Không gán tự động `edibleYield=1`, kcal, giá, thời gian, nơi bán, số suất hoặc kiểm định quyền ảnh.

## 2. Danh sách gốc 41 IDs ứng viên — không có nghĩa phủ đủ 30 món

**Cột Vai trò:** `input?` = có thể là mặt hàng mua nếu source xác nhận; `derived` = sản phẩm chế biến nội bộ, có thể mua riêng trong trường hợp được ghi nhận tách biệt; `fixture` = chỉ tình huống phân biệt tên, chưa ghi dùng trong 30 recipe. **Units** là đề xuất, dấu `?` = unresolved (không coi được phép). Dị ứng trứng/sữa/đậu nành/lúa mì/giáp xác được gắn sơ bộ khi danh tính rõ; các nguyên liệu đóng gói khác phải xem nhãn/SKU thực.

| # | Candidate ID | Tên chuẩn ứng viên / alias có điều kiện | Vai trò / phân biệt cần chốt | Units dự kiến / dị ứng sơ bộ |
|---:|---|---|---|---|
| 01 | `egg-chicken-raw` | Trứng gà sống | input; nguyên vỏ, kích cỡ ?; không là trứng vịt | piece; g? / egg |
| 02 | `egg-chicken-boiled` | Trứng gà luộc | derived trong #01/#11, chỉ mua riêng khi nguồn yêu cầu | piece; g? / egg |
| 03 | `bread-wheat-baguette` | Bánh mì ổ lúa mì | input? loại ổ/kích cỡ/nhãn ? | g,kg; piece? / wheat; SKU? |
| 04 | `rice-regular-dry` | Gạo tẻ khô | input #03; #04 loại gạo chưa chốt; khác cơm | g,kg / — |
| 05 | `rice-cooked` | Cơm chín | input tồn #06 chỉ nếu lịch sử bảo quản an toàn, hoặc derived từ gạo | g,kg; chén? / — |
| 06 | `rice-glutinous-dry` | Gạo nếp khô | input #07/#23; không alias gạo tẻ | g,kg / — |
| 07 | `mung-bean-whole-dry` | Đậu xanh còn vỏ khô | input #28, #07 nếu chọn tự đãi vỏ | g,kg / nhãn? |
| 08 | `mung-bean-split-dry` | Đậu xanh cà vỏ khô | input #07 nếu chọn dạng đã cà; không mặc định cùng yield với #07 | g,kg / nhãn? |
| 09 | `sweet-potato-raw` | Khoai lang sống | input #08; loại/cỡ và mua gồm vỏ ? | g,kg; piece? / — |
| 10 | `sweet-potato-steamed` | Khoai lang hấp | derived #08, không gộp với củ sống | g,kg; piece? / — |
| 11 | `tomato-fresh-raw` | Cà chua tươi | input #02/#09/#10; #09 có cà lớn/bi cần line variety | g,kg; piece? / — |
| 12 | `tomato-sauce` | Sốt cà chua chế biến | fixture phân biệt, không tự đưa vào #10 dùng cà tươi | g,kg; ml? / SKU? |
| 13 | `tofu-plain` | Đậu phụ trắng; đậu hũ trắng | input #25/#26, biến thể mềm/cứng/quy cách ? | g,kg; piece? / soy |
| 14 | `tofu-fried` | Đậu phụ chiên sẵn | **input mua sẵn #10**; derived #25/#26, không double purchase | g,kg; piece? / soy; dầu/SKU? |
| 15 | `pork-belly-raw` | Ba chỉ heo/lợn sống | input #14; #11 cut còn cần quyết định | g,kg / — |
| 16 | `pork-shoulder-raw` | Nạc vai heo/lợn sống | candidate cut; không mặc định cho #14 hoặc nạc dăm #24 | g,kg / — |
| 17 | `pork-minced-raw` | Thịt heo/lợn bằm sống | input #03/#15, #03 source chọn nạc vai HOẶC thăn | g,kg / — |
| 18 | `chicken-meat-raw` | Thịt gà sống, chưa rõ cut | candidate generic, **không đủ cụ thể cho ức gà #04 hoặc gà nguyên #23** | g,kg / — |
| 19 | `chicken-shredded-cooked` | Gà chín xé | derived từ nguyên con #23, không mua thêm | g,kg; chén? / — |
| 20 | `ginger-fresh` | Gừng củ tươi | input; băm/sợi/lát là preparation, không mua 3 lần | g,kg; piece? / — |
| 21 | `lemongrass-fresh` | Sả tươi | input; cây/phần thân dùng và yield ? | g,kg; piece? / — |
| 22 | `rau-ngot-fresh` | Rau ngót tươi | input #15; cân trước/sau nhặt ? | g,kg; bó? / — |
| 23 | `pumpkin-whole-raw` | Bí đỏ nguyên quả sống | input #16 nếu cân gồm vỏ/hạt | g,kg; piece? / — |
| 24 | `pumpkin-flesh-raw` | Thịt bí đỏ đã sơ chế sống | input #16 nếu thật mua phần bỏ vỏ; có thể derived từ #23 | g,kg / — |
| 25 | `water-spinach-fresh` | Rau muống tươi | input #18; cắt bỏ cọng/khối lượng còn lại ? | g,kg; bó? / — |
| 26 | `choy-sum-fresh` | Cải ngọt tươi | input #19; khác cải bẹ xanh của #05 | g,kg / — |
| 27 | `garlic-fresh` | Tỏi tươi | input; tép/củ chưa có g/đơn vị | g,kg; piece? / — |
| 28 | `shrimp-whole-shell-on-raw` | Tôm sống nguyên con còn vỏ | input chỉ nếu loài/đầu/vỏ xác nhận; **không gán tự động #20** | g,kg; piece? / crustacean |
| 29 | `shrimp-peeled-raw` | Thịt tôm sống đã bóc | input riêng nếu mua bóc sẵn, hoặc derived | g,kg / crustacean |
| 30 | `shrimp-peeled-cooked` | Tôm đã bóc/chín | derived từ tôm sống #21/#22, không thêm mua | g,kg; piece? / crustacean |
| 31 | `malabar-spinach-fresh` | Mồng tơi tươi | input #21; cân trước/sau nhặt ? | g,kg / — |
| 32 | `rice-paper-dry` | Bánh tráng cuốn khô | input #22; 10 lá không là 10 suất | g,kg; piece? / nhãn? |
| 33 | `rice-vermicelli-fresh` | Bún tươi | input #22/#24; chưa tự đồng nhất bún đồng xu #25 | g,kg / nhãn? |
| 34 | `rice-vermicelli-dry` | Bún khô | candidate khác bún tươi; không gán cho #22/#24 | g,kg / nhãn? |
| 35 | `fermented-shrimp-paste` | Mắm tôm | input #25, SKU/process/safety BLOCKED | g,kg; ml? / crustacean? theo SKU |
| 36 | `yogurt-dairy-plain` | Sữa chua từ sữa chưa chốt đường | candidate chưa đủ cho #27 **có đường**, cần ID subtype mới | g,kg; hộp? / milk; SKU? |
| 37 | `banana-fresh` | Chuối tươi | input #29; giống/vỏ/cỡ/ruột ăn được ? | g,kg; piece? / — |
| 38 | `lime-fresh` | Chanh ta/chanh xanh nếu xác nhận đúng loài | candidate, không mặc định #30 | g,kg; piece? / — |
| 39 | `lemon-fresh` | Chanh vàng nếu xác nhận | candidate, không đồng nhất lime và chưa gán #30 | g,kg; piece? / — |
| 40 | `sugar-white-granulated` | Đường cát trắng | input nếu đúng loại; không gộp đường phèn/vàng | g,kg / — |
| 41 | `water-potable` | Nước sạch dùng nấu/uống | input/resource theo món, không tự đưa nước dùng/đá vào shopping | ml,l / — |

**Ghi chú allergen:** `—` chỉ là chưa gắn từ danh tính, không phải nhãn `allergen-free`. `crustacean?` mắm tôm cần đúng sản phẩm, không suy đảm bảo từ tên hoặc cách pha. Nếu schema chỉ chấp nhận taxonomy khác, AGY phải map theo contract chứ không sửa schema. `piece?`, `chén?`, `bó?`, `hộp?` không phải approved conversion. `purchaseGroupId` chưa chốt cho 41 ID; output derived không tự là purchase line.

## 3. Thiếu ID và source-specific distinctions sau khi đọc 30 hồ sơ

Bản v2 crosswalk có mapping **30/30 recipe → danh tính nguyên liệu cần dùng**, nhưng **không phải 30 recipes resolve đủ ID**. Các candidate IDs còn phải thiết kế sau T02 gồm: `egg-duck-raw` (#09), `chicken-breast-raw` (#04), `chicken-whole-bone-in-raw` (#23), `chicken-bone-in-cut-raw` (#13), `instant-noodles-pack-unknown` + `mustard-greens-fresh` (#05), `dried-shiitake` + `lettuce-fresh` + bột ngô (#04), `fish-basa-bone-in-raw` (#12), `fish-snakehead-bone-in-raw` + dọc mùng (#17), `pork-lean-fatty-raw` (#24, tên nạc dăm cần reviewer), `pork-hock-boneless-raw` + `rice-vermicelli-coin-fresh` (#25), `yogurt-dairy-sweetened` (#27), cùng khoai tây/cà rốt/hành, rau phụ và nhiều gia vị/nhãn SKU khác. Những tên `*-unknown` ở research **không chuyển thành item chính thức**; unresolved ID/form/quantity là blocker, không phải 0.

**Xung đột cần maintainer/T02 quyết định schema:** Một ID + form line hay tách ID mua khác? Derived output/yield graph? Purchase group có đồng nhất được mà không trừ kho nhầm không? Phân biệt `weightStage`, SKU, alternative và optional ra sao? Trong khi chưa có contract, phương án đề xuất của AGY: một purchasable identity cho mỗi mặt hàng/cut/form được xác minh; derived không tạo lượt mua, quantity không đủ thì giữ unresolved, không ép dữ liệu qua schema.

## 4. Source register, conversions và release gates

- 30 primary URLs và metadata/biến thể đã ghi ở [crosswalk v2](ingredient-source-crosswalk.md), đối chiếu [QA độc lập #18](https://github.com/MMSsy596/Solar_Master_Chef/pull/18); ngày nhóm truy cập 2026-09-20, trạng thái ảnh/văn bản của từng nguồn: **chưa xác nhận quyền sử dụng lại**. Không tái dùng ảnh/văn bản gốc. AGY lượt cập nhật đã đọc nội dung ba nguồn mới A03/A04/A07 và trích đoạn chính A08; 26 trang còn lại không kiểm trực tiếp lần nữa. Source FDA/USDA/FoodSafety.gov dùng cho thông tin an toàn/dị ứng, không là nguồn công thức/nhãn của món cụ thể.
- Conversion register: `g↔kg` và `ml↔l` là đơn vị cùng thứ nguyên (kích hoạt theo T02); `piece→g`, bó→g, hộp→g, tôm/cá nguyên→edible, quả/chanh→nước cốt, gạo→cơm, nguyên liệu sống→chín và g↔ml **UNVERIFIED** nếu thiếu đúng nguồn/SKU và phương pháp. Không tự đặt tỷ lệ hao hụt hoặc `edibleYield=1`. Các lượng theo source chỉ là **nguyên văn số liệu thực tế được diễn đạt riêng**, không phải số mua đã duyệt.
- Current research status: **6 blocked (#03,#04,#08,#20,#25,#27), 24 needs_review; #07 thêm QA HOLD, toàn bộ 30 HOLD phát hành, 0 verified/published**. T02 chưa merge/frozen; validator T03 và kiểm thử công thức **CHƯA CHẠY**. Sau T02, chốt alias/cut/form/SKU và source rights/safety từng món, làm `content/` trong PR khác (batch nhỏ, có validator và reviewer) và không auto-merge.

**Dấu mốc:** `researched` ≠ `source audited` ≠ `reviewed` ≠ `verified` ≠ `published`. Tên 41 IDs chỉ là nghiên cứu, không cấp phép đưa công thức lên web hoặc khẳng định giỏ hàng chính xác.
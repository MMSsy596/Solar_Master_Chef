# Solar Master Chef — Ingredient Dictionary Proposal (AGY / T03 research)

**Ngày:** 2026-09-20. **Trạng thái:** DRAFT / đề xuất, **không phải** catalog hay công thức `verified`, **chưa có** schema frozen. **Owner:** AGY — ChatGPT Web. **Input:** `docs/planning/09_RECIPE_BACKLOG.md` trong gói handoff người dùng cung cấp, 30 món ứng viên; tài liệu backlog chưa tồn tại trên `main` khi lập đề xuất. Chỉ sửa tệp nghiên cứu này; không sửa `content/`, `src/`, `schemas/`, `package*.json`, board hoặc research batch A/B/C.

## 1. Quy tắc canonical và QA

- ID bất biến, lowercase `kebab-case`. Tách loại thực phẩm, phần cắt, hình thức mua/phần ăn và trạng thái sống/chín khi chúng ảnh hưởng định lượng, tồn kho hoặc an toàn. ID dưới đây là **candidates**; chỉ chốt sau T02 + review. Alias chỉ dùng khi cùng mặt hàng, cùng phần cắt và cùng trạng thái. Ví dụ, `heo/lợn` hợp lệ với cùng cut; `ba chỉ ≠ nạc vai ≠ thịt xay`, `cà chua tươi ≠ sốt cà chua`, `gạo khô ≠ cơm`, `tôm còn vỏ ≠ tôm bóc vỏ`, `bún khô ≠ bún tươi`. Tên giống nhau không tự cho phép substitution.
- `purchaseGroupId` **đề xuất tạm bằng ID ứng viên**. Không gộp lượng hoặc trừ tồn giữa các dạng sống/chín, vỏ/không vỏ, phần cắt hay SKU khác nhau. Có thể đề xuất nhóm hiển thị sau review nhưng không đồng nhất với nhóm phân bổ.
- Units đề xuất: thực phẩm cân `g,kg`, chất lỏng `ml,l`; `piece` chỉ khi loại/cỡ và logic theo quả/cái đã rõ. `g↔kg` và `ml↔l` chỉ là chuyển đổi cùng thứ nguyên; không mặc định `piece↔g`, `bó↔g`, `g↔ml`, `raw↔cooked`, `whole↔edible` hoặc `shell-on↔peeled`. Dấu `?` trong units là **chưa phê duyệt**, không đưa vào allowedUnits.
- Dị ứng là **gắn cờ sơ bộ theo danh tính**, tham khảo chín nhóm chất gây dị ứng chính của FDA [EXT-01]. `—` chỉ là chưa thấy tín hiệu từ tên, **không có nghĩa an toàn cho người dị ứng**. Sản phẩm đóng gói, pha trộn, dầu chiên, mắm, bánh và nguy cơ nhiễm chéo cần đọc nhãn thực tế [EXT-02]. Tham khảo FDA không đồng nghĩa chứng thực quy định Việt Nam.
- Tuyệt đối không đoán khối lượng, tỷ lệ hao hụt, mật độ, thời gian/nhiệt độ chế biến, lượng ăn, kcal, SKU, nơi bán, giá hay ảnh/licence. Dữ liệu thiếu giữ `unknown/null`; món có rủi ro phải qua review.

**Ký hiệu:** `B` = chỉ có tên hoặc ca kiểm thử từ backlog (không phải nguồn công thức); `F` = dị ứng tham khảo FDA (không phải xét nghiệm SKU); `?` = chưa xác minh qua nguồn công thức/nhãn/reviewer. Cột units là thiết kế dự kiến, không phải validator đã thông qua.

## 2. Đề xuất 41 ingredient IDs

| Candidate ID | Tên Việt / alias cùng mặt hàng | Định danh, cut, trạng thái, giới hạn | purchaseGroupId tạm | Units đề xuất | Dị ứng sơ bộ | Chứng cứ / việc cần xác minh |
|---|---|---|---|---|---|---|
| `egg-chicken-raw` | Trứng gà sống | Nguyên quả có vỏ; backlog chỉ nêu trứng, chưa xác minh loài | self | piece; g? | egg | B,F; ? loài/cỡ/vỏ |
| `egg-chicken-boiled` | Trứng gà luộc | Thành phẩm, không đồng nhất tồn với trứng sống | self | piece; g? | egg | B,F; ? loài/bóc vỏ |
| `bread-wheat-baguette` | Bánh mì lúa mì | Chỉ dùng khi xác định loại bánh, thành phần, cỡ ổ | self | g,kg; piece? | wheat; nhãn? | B,F; ? loại/nhãn/cỡ |
| `rice-regular-dry` | Gạo tẻ khô; gạo tẻ | Hạt chưa nấu; gạo trong backlog chưa rõ tẻ/nếp | self | g,kg | — | B; ? chủng loại |
| `rice-cooked` | Cơm chín; cơm đã nấu | Không chuyển đổi trực tiếp sang gạo khô | self | g,kg | — | B; ? gạo/bảo quản |
| `rice-glutinous-dry` | Gạo nếp khô; nếp | Không đồng nhất gạo tẻ | self | g,kg | — | B; ? chủng loại |
| `mung-bean-whole-dry` | Đậu xanh nguyên hạt khô | Còn vỏ, khác đậu đã cà | self | g,kg | nhãn? | B; ? dạng hạt |
| `mung-bean-split-dry` | Đậu xanh cà vỏ khô | Đã tách vỏ, không mặc định tương đương nguyên hạt | self | g,kg | nhãn? | B; ? dạng hạt |
| `sweet-potato-raw` | Khoai lang sống; củ khoai lang | Loại/vỏ/cỡ và edible yield chưa rõ | self | g,kg; piece? | — | B; ? cỡ/yield |
| `sweet-potato-steamed` | Khoai lang hấp | Thành phẩm, không gộp lượng với củ sống | self | g,kg; piece? | — | B; ? yield |
| `tomato-fresh-raw` | Cà chua tươi; cà chua sống | Không alias với sốt hoặc tương cà | self | g,kg; piece? | — | B; ? cỡ |
| `tomato-sauce` | Sốt cà chua | Sản phẩm chế biến, thành phần theo SKU | self | g,kg; ml? | nhãn? | B; chỉ là case, ? có dùng thực |
| `tofu-plain` | Đậu phụ trắng; đậu hũ trắng | Thành phẩm chưa chiên, cần xác định loại/mềm-cứng | self | g,kg; piece? | soy | B,F; ? quy cách |
| `tofu-fried` | Đậu phụ chiên; đậu hũ chiên | Thành phẩm khác đậu trắng; có thể chứa thành phần từ dầu | self | g,kg; piece? | soy; nhãn/dầu? | B,F; ? dùng làm input? |
| `pork-belly-raw` | Ba chỉ heo sống; ba chỉ lợn sống | Cut ba chỉ, không alias với nạc vai | self | g,kg | — | B; ? món thực dùng |
| `pork-shoulder-raw` | Nạc vai heo sống; nạc vai lợn sống | Cut vai, không alias với ba chỉ | self | g,kg | — | B; ? món thực dùng |
| `pork-minced-raw` | Thịt heo xay sống; thịt lợn băm sống | Chỉ khi xác minh loài heo; cut chưa rõ | self | g,kg | — | B; ? loài/cut |
| `chicken-meat-raw` | Thịt gà sống | Phần thịt, da/xương chưa rõ; yield unknown | self | g,kg | — | B; ? cut/xương |
| `chicken-shredded-cooked` | Thịt gà chín xé | Khác gà sống | self | g,kg | — | B; ? quy trình/yield |
| `ginger-fresh` | Gừng tươi; củ gừng | Khác bột gừng, vỏ chưa xác định | self | g,kg; piece? | — | B; ? phần ăn |
| `lemongrass-fresh` | Sả tươi; cây sả | Phần sử dụng và cỡ cây cần xác định | self | g,kg; piece? | — | B; ? cut/yield |
| `rau-ngot-fresh` | Rau ngót tươi; lá rau ngót | Lá/cành bán theo bó; bó không là unit đã duyệt | self | g,kg | — | B; ? phần ăn |
| `pumpkin-whole-raw` | Bí đỏ nguyên quả; bí ngô nguyên quả | Có vỏ/hạt không ăn, không tự quy đổi | self | g,kg; piece? | — | B; ? cỡ/yield |
| `pumpkin-flesh-raw` | Thịt bí đỏ sống đã sơ chế | Phần ăn được, khác quả nguyên | self | g,kg | — | B; ? cách mua |
| `water-spinach-fresh` | Rau muống tươi; rau muống | Thân/lá, không tự đổi bó sang g | self | g,kg | — | B; ? edible yield |
| `choy-sum-fresh` | Cải ngọt tươi; rau cải ngọt | Không đồng nhất với loại cải khác | self | g,kg | — | B; ? phần ăn |
| `garlic-fresh` | Tỏi tươi; củ tỏi | Tép/củ không tự quy đổi khối lượng | self | g,kg; piece? | — | B; ? bóc vỏ/cỡ |
| `shrimp-whole-shell-on-raw` | Tôm sống nguyên con còn vỏ | Loài/đầu/vỏ chưa rõ; yield unknown | self | g,kg; piece? | crustacean_shellfish | B,F; ? loài/form |
| `shrimp-peeled-raw` | Thịt tôm sống bóc vỏ | Khác tôm nguyên con | self | g,kg | crustacean_shellfish | B,F; ? sử dụng |
| `shrimp-peeled-cooked` | Thịt tôm chín bóc vỏ | Khác thịt tôm sống | self | g,kg; piece? | crustacean_shellfish | B,F; ? món gỏi cuốn |
| `malabar-spinach-fresh` | Rau mồng tơi tươi; mồng tơi | Bó→g không xác minh | self | g,kg | — | B; ? phần ăn |
| `rice-paper-dry` | Bánh tráng cuốn khô | Không tự coi bánh đa nem là alias; nhãn thay đổi | self | g,kg; piece? | nhãn? | B; suy từ tên gỏi cuốn, ? thực dùng |
| `rice-vermicelli-fresh` | Bún tươi | Khác bún khô và mì | self | g,kg | nhãn? | B; ? dạng sử dụng |
| `rice-vermicelli-dry` | Bún khô | Không chuyển đổi khối lượng sang bún tươi | self | g,kg | nhãn? | B; ? có dùng thực |
| `fermented-shrimp-paste` | Mắm tôm | Sản phẩm lên men; thành phần/loài theo nhãn | self | g,kg; ml? | crustacean_shellfish; nhãn? | B,F; ? SKU |
| `yogurt-dairy-plain` | Sữa chua làm từ sữa | Không tự đồng nhất sữa chua có đường/không đường | self | g,kg; ml? | milk; nhãn? | B,F; ? loại/đường |
| `banana-fresh` | Chuối tươi; quả chuối | Giống, vỏ, độ chín, cỡ ảnh hưởng yield | self | g,kg; piece? | — | B; ? giống/khối lượng ăn được |
| `lime-fresh` | Chanh xanh/chanh ta (chỉ khi xác minh) | Chưa xác định giống; không alias với chanh vàng | self | g,kg; piece? | — | B; ? giống/lượng nước |
| `lemon-fresh` | Chanh vàng; lemon (chỉ khi xác minh) | Không alias với lime | self | g,kg; piece? | — | B; ? thực dùng |
| `sugar-white-granulated` | Đường cát trắng; đường trắng | Không tự đồng nhất đường vàng/phèn | self | g,kg | — | B; ? loại thực dùng |
| `water-potable` | Nước sạch dùng nấu; nước uống được | Đo theo thể tích, không đặt mật độ ngầm | self | ml,l | — | B; ? nhóm shopping |

**Lưu ý:** `self` ở cột nhóm mua = chính Candidate ID ở đầu dòng, không phải một ID mới. `piece?` và `ml?` chưa phê duyệt. Không khởi tạo JSON thật hoặc `edibleYield=1` từ bảng này.

## 3. Các điểm đang chặn định danh

| Vấn đề | Món liên quan | Điều kiện giải quyết |
|---|---|---|
| Trứng chưa rõ gà/vịt, kích cỡ, có vỏ | A01,A02,A06,A09,B11 | Batch xác định loài, trạng thái và lượng; không mặc định trứng gà. |
| Thịt bằm/thịt kho/thịt xào chưa rõ cut/loài | A03,B11,B14,B15,C22,C24 | Tài liệu nguồn xác định; ba chỉ, nạc vai và thịt xay là ID khác nhau. |
| Cá chưa rõ loài, có xương hay phi lê | B12,B17 | Chưa tạo canonical chung `fish`; chờ loài/form từ batch. |
| Mì/rau trong mì xào rau | A05 | Chờ loại mì sống/chín, quy cách gói, loại rau, nhãn. |
| Gạo tẻ/nếp/cơm chín/bảo quản | A03,A04,A06,A07,C23 | Tách IDs và kiểm tra nguồn. |
| Đậu xanh nguyên hạt hay đã cà | A07,C28 | Không gộp 2 dạng; chờ nguồn. |
| Cà tươi, sốt cà hay tương cà | A10 | Chờ nguồn chốt hình thức, không thay thế theo tên. |
| Chất tạo chua canh cá | B17 | Không đoán me/dứa/chanh/cà chua. |
| Tôm có đầu/vỏ, tôm bóc vỏ và tôm luộc | B20,C21,C22 | Chờ loài/form và yield có nguồn. |
| Bún khô/tươi, bánh tráng, rau thơm | C22,C24,C25 | Chờ source/nhãn cụ thể. |
| Sữa chua, trái cây sinh tố, loại chanh | C27,C29,C30 | Chờ nguồn và SKU thực; không đoán thành phần phụ. |
| Dầu, muối, nước mắm và gia vị | Nhiều món | Chỉ thêm khi batch có nguồn, không tự tạo lượng hoặc công thức. |

## 4. Ma trận 30 món — coverage ứng viên, không phải recipe thật

Mã A01–C30 là vị trí trong backlog, **không phải recipe ID chốt**. Các IDs sau là candidates có điều kiện; ký hiệu `?` yêu cầu research, không phải danh sách nguyên liệu đã hoàn chỉnh.

| Món | Candidate IDs / uncertainty |
|---|---|
| A01 Trứng luộc | `egg-chicken-raw` → `egg-chicken-boiled`; ? loài/cỡ |
| A02 Bánh mì trứng ốp la | `egg-chicken-raw`, `bread-wheat-baguette`; ? bánh/dầu/rau |
| A03 Cháo thịt bằm | `rice-regular-dry`, `pork-minced-raw`, `water-potable`; ? loài thịt/gạo |
| A04 Cháo gà | `rice-regular-dry`, `chicken-meat-raw`; ? cut/xương |
| A05 Mì xào rau | ? mì/rau/dầu chưa đủ thông tin định danh |
| A06 Cơm rang trứng | `rice-cooked`, `egg-chicken-raw`; ? loài/bảo quản |
| A07 Xôi đậu xanh | `rice-glutinous-dry`, `mung-bean-whole-dry` HOẶC `mung-bean-split-dry`; ? loại đậu |
| A08 Khoai lang hấp | `sweet-potato-raw` → `sweet-potato-steamed`; ? yield |
| A09 Trứng chiên cà chua | `egg-chicken-raw`, `tomato-fresh-raw`; ? loài |
| A10 Đậu phụ sốt cà | `tofu-plain`, `tomato-fresh-raw` HOẶC `tomato-sauce`; ? nguồn |
| B11 Thịt kho trứng | `egg-chicken-raw`; ? thịt/cut/gia vị |
| B12 Cá kho tộ | ? loài cá, đầu/xương/phi lê |
| B13 Gà rang gừng | `chicken-meat-raw`, `ginger-fresh`; ? cut |
| B14 Thịt heo xào sả | `lemongrass-fresh`, `pork-belly-raw` HOẶC `pork-shoulder-raw` chỉ là phương án chờ nguồn |
| B15 Canh rau ngót thịt bằm | `rau-ngot-fresh`; ? loài/cut thịt |
| B16 Canh bí đỏ | `pumpkin-whole-raw` HOẶC `pumpkin-flesh-raw`; ? form |
| B17 Canh chua cá | ? loài cá/chất chua; không đoán substitution |
| B18 Rau muống luộc | `water-spinach-fresh`; ? bó→g |
| B19 Cải ngọt xào tỏi | `choy-sum-fresh`, `garlic-fresh`; ? dầu |
| B20 Tôm rim | `shrimp-whole-shell-on-raw`; ? loài/form/yield |
| C21 Canh mồng tơi nấu tôm | `malabar-spinach-fresh`; ? dạng tôm |
| C22 Gỏi cuốn tôm thịt | `shrimp-peeled-cooked`, `rice-paper-dry` là ứng viên; ? thịt/form/bánh |
| C23 Cơm gà xé | `rice-cooked`, `chicken-shredded-cooked`; ? nấu/bảo quản |
| C24 Bún thịt xào | `rice-vermicelli-fresh` HOẶC `rice-vermicelli-dry`; ? thịt/rau |
| C25 Bún đậu mắm tôm | `tofu-plain`, `fermented-shrimp-paste`; ? bún/form/nguồn |
| C26 Đậu phụ chiên sả | `tofu-plain`, `lemongrass-fresh`; ? dầu |
| C27 Sữa chua hoa quả | `yogurt-dairy-plain` là ứng viên; ? loại sữa/hoa quả |
| C28 Chè đậu xanh | `mung-bean-whole-dry` HOẶC `mung-bean-split-dry`; ? đường/đậu |
| C29 Sinh tố chuối | `banana-fresh`; ? thành phần lỏng/đường |
| C30 Nước chanh | `lime-fresh` HOẶC `lemon-fresh`, `water-potable` ứng viên; ? loại chanh/đường |

## 5. Source register và quyền

| Ref | Nguồn (URL) | Tác giả/chủ thể | Đã xem | Ứng dụng / quyền nội dung và ảnh |
|---|---|---|---|---|
| INT-01 | Gói handoff người dùng cung cấp, `docs/planning/09_RECIPE_BACKLOG.md`; **không có URL công khai đã xác minh** | Người biên soạn handoff; không rõ cá nhân | 2026-09-20 | 30 tên/case; người dùng cung cấp để nghiên cứu, không suy ra license công khai/ảnh. |
| EXT-01 | https://www.fda.gov/food/buy-store-serve-safe-food/food-allergies-what-you-need-know | U.S. Food and Drug Administration, không xác nhận tác giả cá nhân | 2026-09-20 | Chín nhóm dị ứng lớn trong bối cảnh Mỹ; tự diễn đạt, **chưa xác nhận licence nội dung/ảnh toàn trang**, không copy. |
| EXT-02 | https://www.fda.gov/consumers/consumer-updates/have-food-allergies-read-label | U.S. Food and Drug Administration, không xác nhận tác giả cá nhân | 2026-09-20 | Nhãn dị ứng/ingredients và `contains` khác advisory `may contain`; chưa thẩm định quyền sao chép chữ/ảnh, không copy. |
| EXT-03 | https://fdc.nal.usda.gov/data-documentation/ | USDA Agricultural Research Service | 2026-09-20 | Phân biệt loại dữ liệu dinh dưỡng; chưa map FDC record hay kcal; quyền trang/ảnh chưa được xác minh. |
| EXT-04 | https://fdc.nal.usda.gov/api-guide/ | USDA Agricultural Research Service | 2026-09-20 | USDA công bố **dữ liệu FDC public domain / CC0 1.0** và đề nghị ghi nguồn. Không suy rộng sang ảnh/trang khác. Chưa map hoặc tải bản ghi FDC nào. API key phải giữ riêng. |

**Nguồn công thức A/B/C đã xem: 0/30.** Bốn nguồn ngoài đã đọc là nguồn tham khảo dị ứng và hạ tầng dữ liệu dinh dưỡng, **không phải bằng chứng công thức**. Không công thức, ảnh, khối lượng hay kcal nào được xác minh; chưa biết rights đối với từng bài viết/hình minh họa. Mỗi công thức cần register riêng `recipe → nguồn (URL/author/date/rights) → ingredient` sau nghiên cứu.

## 6. Conversion register — deliberately unverified

| Quan hệ | Trạng thái |
|---|---|
| `piece→g`: trứng/bánh mì/chuối/cà chua/khoai/chanh | UNVERIFIED; cần cỡ/SKU hoặc số đo đúng thực phẩm. |
| `bó→g`: rau muống/rau ngót/mồng tơi/cải ngọt | UNVERIFIED; không mặc định bó là unit hợp lệ. |
| `g whole→g edible`: tôm/cá/gà/bí/chuối | UNVERIFIED; chưa có edibleYield. |
| `g raw→g cooked`: gạo/cơm/gà/tôm/đậu/khoai | UNVERIFIED; cần phương pháp nấu và hệ số riêng. |
| `g↔ml`: mắm/sốt/sữa chua/nước ép | UNVERIFIED; cần mật độ đúng sản phẩm nếu có. |
| `g↔kg`, `ml↔l` | Chuyển đổi SI cùng thứ nguyên; chỉ kích hoạt theo engine/contract T02. |

## 7. Gate, review và tình trạng

1. Từ điển này chỉ là research độc lập: reviewer cần chốt alias, granularity, form và purchaseGroup. Tất cả ID mới là ứng viên; **không có JSON catalog** trong PR này.
2. **Sau T02 merged + frozen:** so khớp schema thực và validator Codex, chốt ID/generic rules, thêm `content/ingredients/`, `content/sources.json` ở nhánh dữ liệu riêng. Khi conflict lập hai lựa chọn và ADR nếu thay đổi contract.
3. **Sau các chat A/B/C xuất Markdown nguồn thực:** đối chiếu SKU, lượng, tác giả, rights và provenance từng món; không tự thêm/copy ảnh hoặc văn bản bài viết chưa được phép.
4. **Sau T03 review:** nhập T04 theo PR 5–10 món; mọi công thức AI là draft. Chỉ reviewer có thẩm quyền sau kiểm tra nguồn, định lượng, dị ứng, an toàn và CI mới cho verified; không tự merge main.

**QA chỉ cho tài liệu này:** 41 dòng ứng viên, ID unique và đúng định dạng; 30/30 món trong matrix, tham chiếu ID không thiếu (kiểm tra cấu trúc cục bộ). Không phải QA an toàn hay kiểm tra dữ liệu thực. **Schema validator/CI: chưa chạy** vì T02 chưa có trên `main` khi lập tài liệu. **Branch:** `research/ingredient-dictionary`. **Tài liệu của nhóm A/B/C:** chưa tìm thấy trong repo khi lập.
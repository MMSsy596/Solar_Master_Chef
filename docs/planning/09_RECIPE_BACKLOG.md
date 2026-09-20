# 09 — CANDIDATE RECIPE BACKLOG: 30 món để AGY nghiên cứu

**CẢNH BÁO TRẠNG THÁI:** đây chỉ là danh sách ứng viên nhằm giao việc, CHƯA có công thức, nguồn, số liệu kcal, định lượng hay đánh giá an toàn nào đã được xác minh; không được gắn nhãn verified hoặc đẩy lên website. AGY cần tra nguồn thực, biên tập, kiểm tra quyền và QA như `03_DATA_PLAYBOOK.md` trước khi chuyển trạng thái. Món có thể thuộc nhiều bữa; cách chia batch để đa dạng hóa test.

| # | ID dự kiến | Món ứng viên | Batch | Nhóm nguyên liệu / case muốn kiểm thử |
|---:|---|---|---|---|
| 1 | trung-luoc | Trứng luộc | A | Piece, đơn vị quả, mức chín phù hợp |
| 2 | banh-mi-op-la | Bánh mì trứng ốp la | A | Trứng, bánh mì, dầu, tùy chọn rau |
| 3 | chao-thit-bam | Cháo thịt bằm | A | Gạo, thịt xay, nước, nồi, thời gian |
| 4 | chao-ga | Cháo gà | A | Thịt gà, gạo, an toàn gia cầm |
| 5 | mi-xao-rau | Mì xào rau | A | Mì quy cách gói, rau, dầu |
| 6 | com-rang-trung | Cơm rang trứng | A | Cơm đã nấu, an toàn cơm bảo quản |
| 7 | xoi-dau-xanh | Xôi đậu xanh | A | Gạo nếp, đậu khô, ngâm/đồ |
| 8 | khoai-lang-hap | Khoai lang hấp | A | Piece/g, hấp, định lượng ăn được |
| 9 | trung-chien-ca-chua | Trứng chiên cà chua | A | Thực phẩm chung với các món khác |
| 10 | dau-phu-sot-ca | Đậu phụ sốt cà chua | A | Đậu nành, dị ứng, cà tươi/sốt |
| 11 | thit-kho-trung | Thịt kho trứng | B | Thịt heo, trứng, gia vị review |
| 12 | ca-kho-to | Cá kho tộ | B | Loài cá/cân nặng thịt vs nguyên con |
| 13 | ga-rang-gung | Gà rang gừng | B | Sơ chế gà, nhiệt độ an toàn |
| 14 | thit-xao-sa | Thịt heo xào sả | B | Phần cắt thịt, ratio 800g->1kg |
| 15 | canh-rau-ngot-thit | Canh rau ngót thịt bằm | B | Rau tươi, thịt chia với cháo |
| 16 | canh-bi-do | Canh bí đỏ | B | Quả nguyên vs g phần ăn được |
| 17 | canh-chua-ca | Canh chua cá | B | Cá/chất chua, ingredient substitution |
| 18 | rau-muong-luoc | Rau muống luộc | B | Lượng rau theo bó vs gram |
| 19 | cai-ngot-xao-toi | Cải ngọt xào tỏi | B | Rau + tỏi, 1 chảo tranh resource |
| 20 | tom-rim | Tôm rim | B | Tôm có vỏ, yield, an toàn hải sản |
| 21 | canh-mong-toi-tom | Canh mồng tơi nấu tôm | C | Tôm dùng chung, rau nhanh hỏng |
| 22 | goi-cuon-tom-thit | Gỏi cuốn tôm thịt | C | Cùng tôm + thịt, dị ứng, bảo quản |
| 23 | com-ga-xe | Cơm gà xé | C | Gà từ cùng lô, cooked vs raw |
| 24 | bun-thit-xao | Bún thịt xào | C | Thịt, rau thơm, bún, nhiều thành phần |
| 25 | bun-dau-mam-tom | Bún đậu mắm tôm | C | Nhiều component, dị ứng và nguồn mắm |
| 26 | dau-phu-chien-sa | Đậu phụ chiên sả | C | Đậu nành, xung đột resource xào |
| 27 | sua-chua-hoa-qua | Sữa chua hoa quả | C | Sữa và dị ứng, không cần nấu |
| 28 | che-dau-xanh | Chè đậu xanh | C | Tráng miệng, sugar:review |
| 29 | sinh-to-chuoi | Sinh tố chuối | C | Thức uống có nguyên liệu, máy xay |
| 30 | nuoc-chanh | Nước chanh | C | Thức uống tùy chọn, không auto shopping |

**Đề nghị thay đổi ứng viên:** nếu nguồn không đáp ứng quyền hoặc an toàn, AGY thay bằng món cùng nhóm/case kiểm thử và ghi lý do, không bịa nguồn. Một công thức Việt không có số liệu kcal đáng tin vẫn có thể đăng nếu mức năng lượng được hiển thị là unknown và không dùng để quyết định strict calorie filtering; định lượng nguyên liệu và an toàn vẫn bắt buộc.

**Deliverable từng batch:** bảng provenance kèm 10 JSON đã kiểm duyệt hoặc ít hơn nếu bị loại, danh sách ingredient IDs mới, alias, QA warnings, reviewer, source register và PR thật. Không được báo `verified` chỉ dựa vào kết quả AI đọc một bài viết.

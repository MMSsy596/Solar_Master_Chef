# AGY — Kiểm tra khả năng truy cập nguồn công thức A/B/C

**Ngày kiểm tra:** 2026-09-20. **Task:** T03 (#3). **Phạm vi:** kiểm tra URL nguồn chính và một số dữ kiện có thể đối chiếu, không kiểm định trọn vẹn 30 công thức, không cấp quyền ảnh hoặc xác nhận an toàn. Đọc kèm `ingredient-source-crosswalk.md` (30 URL chính, metadata theo nhóm). File này là **đợt kiểm tra mới hơn**; các thống kê `3 trang đã xem trực tiếp` trong crosswalk/PR description cũ chỉ đúng tại thời điểm tài liệu đó được tạo và được cập nhật bởi báo cáo này.

## 1. Kết quả truy cập

- AGY đã **thử truy cập URL chính của 30/30 món**; 24 URL trả về nội dung bài qua thao tác mở trang; 6 URL mở trực tiếp gặp lỗi công cụ (cache miss/timeout/internal error) nhưng công cụ tìm kiếm trả về nội dung trích xuất theo đúng URL. Đây là **khả năng đọc bản lưu/index tại phiên**, không bảo đảm URL đang hoạt động trên mọi thiết bị hoặc dữ kiện trang không đổi. Với 6 URL này, metadata/hướng dẫn phải được kiểm lại trên trang gốc trước review.
- **Page opened (24):** #01, #02, #03, #06, #07, #08, #10, #11, #12, #13, #14, #17, #19, #20, #21, #22, #23, #24, #25, #26, #27, #28, #29, #30.
- **Direct open failed; indexed search excerpt accessible (6):** #04 cháo gà, #05 mì xào rau, #09 trứng cà chua, #15 canh rau ngót, #16 canh bí đỏ, #18 rau muống luộc. Không gọi là full-page verified.
- Nguồn công thức được đăng ký trong ba hồ sơ A/B/C: 30 primary URLs, 5 comparator URLs trong crosswalk; nghiên cứu 30 món **vẫn 7 blocked / 23 needs_review / 0 verified**. Đọc URL không tương đương với đối chiếu toàn bộ số liệu, nhận quyền sao chép, thử bếp, duyệt dinh dưỡng hoặc duyệt safety. Không có `content/` JSON hay validator T02 được thực thi trong đợt này.

| Món/nguồn | Kênh đọc | Kết luận giới hạn |
|---|---|---|
| A #01–03 | Open article | Page accessible; #03 là biến thể **có trứng** nên vẫn blocked cho món đích. |
| A #04 | Search-index excerpt, open lỗi | Xác nhận đúng bài cháo gà nguyên con **kèm gỏi**. Trích đoạn có khâu phơi gạo 1–2 ngày và bước nước luộc khoảng 3 L cho biến thể này. Không chuyển 3 L hay thời gian phơi sang công thức cháo gà độc lập. Trang hướng dẫn rửa gà sống: cần bỏ trong hướng dẫn xuất bản theo review an toàn, không chép lại. |
| A #05 | Search-index excerpt, open lỗi | Bài tìm kiếm hiển thị biến thể 1: 2 gói mì, 400 g cải bẹ xanh, 4 củ hành tím, dầu hào 1 tbsp, dầu ăn 2 tbsp. Gram/gói và nhãn vẫn unknown. |
| A #06–08 | Open article | #07 là biến thể có lá dứa/cốt dừa/đậu đã cà; #08 nguồn kỹ thuật hấp không phải nguồn khẩu phần món hấp độc lập. |
| A #09 | Search-index excerpt, open lỗi | Biến thể 1: 100 g cà chua lớn + 100 g cà chua bi; trứng gà **hoặc vịt**; gia vị hỗn hợp 10 g không được phân bổ. Dữ kiện khớp điểm chặn của nhóm A. |
| A #10 | Open article | Nguồn dùng đậu phụ **chiên sẵn**; không dùng đậu trắng như input mặc định. |
| B #11–14 | Open article | #12 cá basa có xương khác #17 cá lóc; #14 ba chỉ 300–400 g và muỗng không nêu kích cỡ. **Trang #14 hiển thị 09/05/2025 trong tiêu đề và `Cập nhật lúc: 19:59 PM 09/05/2025`, không có 2026 trong văn bản trả về.** Ghi `displayed_page_date=2025-05-09`, `date_type=displayed_or_updated`; `original_publication_date=unknown` cho tới khi tác giả/xuất bản xác minh, không nhận 08/08/2026 từ search snippet như ngày xuất bản chắc chắn. |
| B #15 | Search-index excerpt, open lỗi | Kamereo hiển thị tác giả phuongnga291103, 05/02/2026, khoảng 3 người, rau 200 g, thịt bằm 150 g, hành 2 củ; không xác định rau cân trước/sau nhặt; hạt nêm trong các bước phải duyệt. |
| B #16 | Search-index excerpt, open lỗi | Biến thể 1 có bí 500 g, thịt bằm 200 g có mỡ, 4 suất; các bước gọt bí sau định lượng, chưa xác định trọng lượng mua/ăn. Không mượn lượng của biến thể 2. |
| B #17 | Open article | Nguồn nêu `cá lóc (cá quả)` 400 g khoảng 2 khúc, `bạc hà (dọc mùng)` 100 g là cọng dùng nấu canh, không phải lá mint; kcal hiện trên trang không có phương pháp đủ cho app, tiếp tục unknown. |
| B #18 | Search-index excerpt, open lỗi | Kingfoodmart ghi 500 g rau muống, 5 người, hạt nêm 1 tbsp, MSG 1 tsp; nước luộc không có ml và rau có nhặt sau khi nêu 500 g. |
| B #19–20 | Open article | #19 chỉ biến thể 2; #20 nguồn trực tiếp cho 500 g tôm bạc, **không ghi số suất**, cắt đầu/đuôi nhưng không xác quyết đã bóc vỏ hay cân tại giai đoạn nào. Status blocked giữ nguyên. |
| C #21 | Open article | 4 con tôm, 200 g rau; bước ướp 15 phút so với đầu bài 10 phút chuẩn bị + 5 phút nấu. Thịt tôm bóc vỏ là output từ tôm mua. |
| C #22 | Open article | Biến thể 1 ghi 300 g thịt heo + 300 g tôm + 200 g bún tươi + 10 bánh tráng, **không chốt số suất**. MỚI: nước chấm trong **chính biến thể 1** ghi 2 tsp đường, 2 tsp nước, 3 tsp cốt chanh, 5 tsp nước mắm trong bước, dù ingredient list không định lượng. Ghi được số liệu nguồn và cần reviewer kiểm lại; không suy g/ml hay lấy từ biến thể heo quay/bò. Nguồn có hướng dẫn rửa thịt sống, không tự nhận đó là hướng dẫn an toàn được duyệt. |
| C #23–24 | Open article | #23 dùng gà nguyên con -> thịt xé/nước dùng derived, không double-purchase; #24 cần cut nạc dăm và bún tươi chưa đủ số lượng. |
| C #25 | Open article | Danh sách không ghi lượng mắm tôm, bước pha dùng **2 tbsp**; ghi xung đột source-list/source-method nhưng không quy gram hoặc xem dầu nóng/rượu là chứng nhận mắm an toàn. SKU/nhãn/food-safety review bắt buộc. |
| C #26 | Open article | Chỉ recipe đậu chiên sả (không gộp biến thể trứng muối); dầu cấp vào chảo khác lượng hấp thu. |
| C #27 | Open article | Một suất được ghi với nửa dưa hấu và nhiều quả nguyên; blocked, không tự tăng số suất hoặc chuyển quả/hộp sang gram. |
| C #28–30 | Open article | #28 đậu xanh còn vỏ; #29 chỉ biến thể chuối số 1; #30 chỉ chanh truyền thống, không tự chuyển 2 quả thành hằng số 50 ml, đường HOẶC mật ong. |

## 2. Công việc đã xử lý và còn thiếu

**Đã xử lý tại mức nghiên cứu:** đối chiếu A/B/C với 41 ID ban đầu qua file crosswalk; ghi 30 URL, tác giả/ngày theo nguồn nhóm; phân biệt input/derived, cut, loài, form, alias, alternative, dị ứng phụ thuộc nhãn, trường conversion unknown. Bổ sung metadata hiển thị từ nguồn #14, lượng nước chấm #22, cảnh báo nguồn #04 dùng hướng dẫn rửa gà sống không phù hợp khi xuất bản.

**Chưa được phép gọi là done/verified:** chưa kiểm tra toàn văn và metadata của 6 trang mở lỗi; chưa xác minh độc lập từng dòng định lượng/giấy phép của 30 bài; chưa có nutrition mapping/yield/cook-test/food safety expert/rights; chưa quyết canonical đầy đủ; chưa có T02 frozen hoặc validator; không có dữ liệu ứng dụng. `quantity_unknown ≠ 0`, `source amount ≠ standardized purchasable quantity`. Không import 30 bản ghi sang `content/`.

**Gate kế tiếp:** maintainer duyệt T01 PR #6, Codex hoàn thiện và merge T02 schema v1; người kiểm duyệt nguồn/safety/rights xem hồ sơ còn blockers. AGY mới được tạo T03 JSON khi contract frozen và review, sau đó từng lô T04 tối đa 5–10 món, luôn draft cho đến khi đủ bằng chứng.

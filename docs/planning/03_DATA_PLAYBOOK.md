# 03 — DATA PLAYBOOK: công thức là sản phẩm quan trọng nhất

## 1. Chính sách ưu tiên
Không sinh hàng trăm món rồi đo bằng số lượng. Khởi đầu **30 công thức đã kiểm duyệt**, đa dạng bữa chính/phụ, phương pháp nấu, thiết bị và số lượng nguyên liệu chung để kiểm thử phân bổ. Mỗi công thức có source register và nguồn đối chiếu độc lập nếu có; công thức do AI phác thảo là `draft`, không tự đổi thành `verified`.

Nội dung tham khảo: trang/ấn phẩm ẩm thực có uy tín, hướng dẫn từ cơ quan an toàn thực phẩm khi liên quan kỹ thuật an toàn, dữ liệu dinh dưỡng định danh rõ. Không sao chép nguyên văn văn hướng dẫn, ảnh/video của bên khác nếu thiếu phép. Lưu URL, tên nguồn, tác giả khi có, ngày truy cập, giấy phép/quyền sử dụng và ghi nhận thay đổi. Dùng diễn đạt độc lập, thử nghiệm hoặc biên tập lại công thức theo dữ kiện và nguồn hợp lệ. Cần kiểm tra pháp luật địa phương nếu định tái sử dụng nội dung được bảo hộ, không xem quy tắc bản quyền một quốc gia là tự động áp dụng ở mọi nơi.

## 2. Pipeline AGY phụ trách
`candidate -> extracted -> normalized -> cross_checked -> safety_checked -> reviewed -> verified -> published`. Các trạng thái có thể quay về rejected hoặc needs_revision; CI chỉ build nội dung `verified` vào catalog public.

1. Lập danh sách 30 món, mục tiêu: ≥8 món sáng/phụ, ≥12 món trưa/tối và còn lại linh hoạt; các món có thể thuộc nhiều bữa. Đây là phân bổ công việc, không phải quy tắc dinh dưỡng.
2. Lưu 1–3 URL nguồn cho mỗi món; metadata và giấy phép; tuyệt đối không đưa URL giả.
3. Chuẩn hóa tên nguyên liệu về ID: ví dụ `thịt lợn` là alias của `thịt heo` nếu cùng phần cắt, nhưng `nạc vai`, `ba chỉ`, `thịt xay` không tự đồng nhất; `cà chua`/`sốt cà chua` không tự gộp; rau gia vị có thể thay thế phải ghi rõ.
4. Chuẩn hóa lượng: gram/ml/piece; các số như `1 bát`, `1 muỗng`, `vừa đủ` giữ textual guidance + yêu cầu review để định lượng có thể tính được; không bịa quy đổi thìa với nguyên liệu không biết mật độ. Biến thiếu định lượng được đánh dấu và không giả tổng mua chính xác.
5. Tách `baseServings`, lượng nguyên liệu, vai trò chính/phụ/gia vị, bắt buộc/tùy chọn, dải scale, ghi chú đặc biệt; hình thức mua khác hình thức ăn được phải mô tả yield có nguồn.
6. Viết các bước rõ ràng, có prerequisite ID, thời gian active/passive, công cụ, phương pháp ướp, điều kiện bảo quản; không tự đặt nhiệt độ/thời lượng an toàn theo trực giác.
7. Đối chiếu dị ứng, sống/chín, nhiễm chéo; phân biệt lựa chọn khẩu vị và điều kiện an toàn. Nếu nguồn mâu thuẫn, đánh dấu `needs_review`.
8. Gắn năng lượng kcal/100g đúng dạng thô/chín nếu có dữ liệu đáng tin và phân biệt nguồn/cơ sở; nếu không thì `unknown`. USDA FoodData Central có API và dữ liệu CC0 nhưng bản nguyên liệu Mỹ có thể không khớp hoàn toàn món Việt.
9. Tạo PR batch 5–10 món với bảng QA; ChatGPT kiểm tra consistency, Codex chạy schema/test, chủ dự án hoặc người được chỉ định duyệt nghiệp vụ trước khi merge.

## 3. Data coverage matrix
Mỗi nhóm thử cần ít nhất một recipe: 1-2 nguyên liệu chính; >5 nguyên liệu; gia vị `review`; nguyên liệu tính theo quả/cái; nguyên liệu có xương hoặc hao hụt; món ướp trước; món cần 2 thiết bị; món có bước song song an toàn; bữa sáng/phụ; món cần mua thêm; món có dị ứng phổ biến; món không có kcal đáng tin; món không scale 1,25 an toàn; món không có ảnh được cấp phép.

## 4. Mẫu biên tập công thức (copy per recipe)
```text
recipe_id:
Tên / aliases:
Bữa / phương pháp / số suất gốc:
Nguồn 1 URL, tác giả, ngày truy cập, giấy phép:
Nguồn 2 nếu có:
Thành phần: ingredient_id | lượng số + unit | vai trò | bắt buộc? | dạng sống/chín | scaling
Dụng cụ / dung tích tối thiểu:
Sơ chế: mỗi bước id, phút, nguyên liệu, phụ thuộc:
Ướp: gia vị, lượng, thời gian, điều kiện nhiệt độ và nguồn:
Nấu: bước, thời gian hoặc dấu hiệu chín có căn cứ, dụng cụ, phụ thuộc:
Bảo quản / nguy cơ / đối tượng cần lưu ý:
Nutrition: loại dữ liệu, định danh, trọng lượng phần ăn, mức độ hoàn chỉnh:
Ảnh: tác giả/quyền/URL hoặc không có ảnh:
Reviewer / ngày review / trạng thái:
```

## 5. An toàn thực phẩm
Theo USDA FSIS: gia cầm đạt nhiệt độ tâm tối thiểu 74°C (165°F); thịt xay 71°C (160°F); thịt miếng bò/heo/cừu 63°C (145°F) và nghỉ tối thiểu ba phút trong phạm vi hướng dẫn liên quan. Thực phẩm dễ hỏng không để ngoài nhiệt độ phòng quá hai giờ, hoặc quá một giờ khi nhiệt độ môi trường trên ~32°C. Đây là dữ liệu tham khảo từ quy định hướng dẫn của Hoa Kỳ: biên tập phải kiểm tra áp dụng theo nguyên liệu cụ thể và hướng dẫn tại Việt Nam; không lấy màu thịt làm chứng cứ đủ chín.

Mỗi công thức có trường an toàn phù hợp thay vì copy một đoạn cảnh báo chung. Không khẳng định rau/hàng thực phẩm “sạch” chỉ dựa vào nhãn; gợi ý chọn nguyên liệu tươi, bao bì còn nguyên, nhãn và hạn dùng, nguồn truy xuất khi có, cách bảo quản sau mua; nơi bán và hàng tồn cần xác minh thực tế.

## 6. Cách đưa công thức lên web tiết kiệm token
- AGY nghiên cứu theo batch 5–10 món, trả JSON + bảng nguồn + danh sách điểm chưa chắc chắn; không gửi cả trang HTML/bài báo vào context.
- ChatGPT review những trường khó (trùng ID, thiếu đơn vị, nguồn mâu thuẫn, lượng gia vị, an toàn), gửi lại **chỉ diff và lỗi**.
- Codex chỉ nhận JSON verified và schema; chạy validator, tạo manifest/index; không yêu cầu tự nghiên cứu lại toàn bộ món.
- Chốt catalog sau mỗi batch; không thay đổi schema trong PR dữ liệu, trừ ADR riêng.
- Dùng image có bản quyền hợp lệ hoặc chưa có ảnh; tuyệt đối không lấy ảnh ngẫu nhiên từ Google để đưa vào website.

## 7. Tiêu chí từ chối công thức
Thiếu nguồn; nguồn mâu thuẫn về an toàn; nguyên liệu không định danh được; khối lượng chính không quy đổi được; hướng dẫn chế biến mơ hồ đến mức không thực hành được; ảnh không rõ quyền; dị ứng bị bỏ sót; đơn vị hoặc biến thể không nhất quán; AI tự tạo mức kcal không có số liệu. Sửa dữ liệu, không tắt validation.

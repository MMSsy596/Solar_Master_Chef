# 01 — PROJECT CONTEXT / PRODUCT SPEC (đề xuất)

> Bản đề xuất gốc ngày 2026-09-20. Dòng về chưa có repository/quyền Git trong tài liệu nguồn là trạng thái lịch sử; xem `START_HERE.md` để biết trạng thái GitHub đã xác minh mới nhất. Không coi sản phẩm hoặc CI hoàn thành chỉ vì repo đã được khởi tạo.

## 1. Intent
Cooking Wiki là web wiki món ăn tiếng Việt với luồng trọng tâm: **tôi đang có nguyên liệu gì → nên nấu gì → chọn nhiều món → cần mua gì → nấu theo trình tự nào → đánh giá**. Đối tượng MVP: cá nhân hoặc một người đại diện lập thực đơn cho một nhóm; công khai đọc công thức; không cần đăng nhập. Thành công đo bằng khả năng giải quyết tình huống thực tế, KHÔNG đo bằng số lượng công thức AI tạo.

Ràng buộc: ít token; ban đầu không database, dùng file Git/JSON; Google Drive chỉ là kho tài liệu tham khảo hoặc bản sao thủ công; web trước Android sau; ba vai trò AGY, Codex, ChatGPT và chủ dự án phê duyệt. Trạng thái repo và agent cập nhật tại `START_HERE.md`.

## 2. Hành trình người dùng — MVP
1. Khai báo nguyên liệu trong kho: danh mục gợi ý tên gần đúng, số lượng + đơn vị hoặc `unknown`, ngày hết hạn nếu biết, trạng thái thô/chín/rã đông. Mỗi lô có thể khác trạng thái và hạn dùng.
2. Chọn số người, bữa sáng/trưa/tối/phụ, khẩu phần ít/vừa/nhiều (chỉ là kích thước phần ăn), tùy chọn mục tiêu kcal nếu người dùng nhập; hạn chế ăn uống/dị ứng là ràng buộc cứng; thời gian và dụng cụ nấu nếu có.
3. Nhận gợi ý gồm ba trạng thái: đủ nguyên liệu đã xác nhận; cần mua thêm lượng xác định; chưa thể xác định vì tồn kho chưa rõ. Hiển thị lý do, mức khớp và thiếu gì; không đưa số kcal như chắc chắn khi thiếu dữ liệu.
4. Chọn 1+ món; mỗi lần thay đổi món hoặc số người phải tính lại một dự thảo phân bổ nguyên liệu từ đầu, không cộng/trừ vào kết quả phân bổ cũ.
5. Nếu tồn kho có 1.000g thịt, món cần 800g: mặc định dùng 800g và để lại 200g; người dùng có thể yêu cầu dùng hết 1.000g nếu công thức cho phép tỷ lệ 1,25. Nếu cần 1.200g: báo thiếu 200g và cho chọn mua thêm/giảm lượng/đổi món. Nếu chất lượng hoặc tỷ lệ gia vị không scale an toàn: cảnh báo và yêu cầu chọn biến thể/duyệt thủ công, không tự nhân mọi giá trị.
6. Hai danh sách: (a) mỗi món gồm toàn bộ thành phần cần dùng + trạng thái đã có/thiếu/chưa rõ; (b) danh sách tổng lượng thiếu cần mua, nhóm hàng tương đương **theo quy tắc thay thế được xác thực**, ghi món tiêu thụ, quy cách bán và sai khác khối lượng mua. Cho đánh dấu chuẩn bị/mua xong.
7. Danh sách mua ưu tiên theo điều kiện bảo quản/chất lượng và vị trí đi chợ do người dùng cung cấp; sản phẩm dễ hỏng mua sát thời điểm về nhà hoặc duy trì chuỗi lạnh. Không phỏng đoán cửa hàng đang còn hàng, giá hay địa chỉ cụ thể.
8. Hiển thị thứ tự chuẩn bị và nấu, thời gian ước tính, phụ thuộc giữa các bước, công việc làm song song phù hợp dụng cụ, vệ sinh dụng cụ sau thịt sống, giữ lạnh nguyên liệu cần thiết. Có thể in hoặc xuất checklist.
9. Sau nấu: đánh giá cá nhân 1–5 sao + ghi chú/đề xuất chỉnh sửa, lưu riêng trên thiết bị; **không hiển thị đánh giá cộng đồng đã xác thực** khi chưa có hệ thống tài khoản/chống spam.

## 3. MVP / Phase 2 / Phase 3
**MVP bắt buộc:** duyệt wiki; 30 công thức đã xác minh; kho nguyên liệu; gợi ý quy tắc; tính khẩu phần/scale; phân bổ đa món; hai danh sách; quy trình nấu; đánh giá cá nhân; sao lưu JSON; responsive; test tự động và SEO cơ bản.

**Sau MVP — cộng tác:** xác thực; nhóm và thành viên; menu chung; phân công hạng mục mua; claim/reassign; thông báo cập nhật; đánh dấu đã mua số lượng cụ thể; quản lý cạnh tranh cập nhật; nhật ký thao tác; đánh giá cộng đồng có kiểm duyệt. Bắt buộc có backend và persistence chung, không giả lập đa thiết bị bằng localStorage/Google Drive công khai.

**Sau cộng tác — Android và nâng cao:** PWA trước khi xét app native; thực đơn tuần; giá/nguồn hàng nếu có API hợp lệ; kết nối nutrition chuyên sâu khi có kiểm định; đồng bộ offline và chính sách xử lý conflict.

## 4. Quy tắc không được bỏ qua
- Số người và lượng mỗi suất là hai tham số khác nhau: lượng mục tiêu mỗi suất x số người = tổng yêu cầu, nhưng còn giới hạn lượng tối thiểu / tối đa của công thức.
- Khẩu phần ít/vừa/nhiều không đồng nghĩa ít/nhiều calo; kcal là kết quả tính từ dữ liệu dinh dưỡng có nguồn, không phải nhãn dự đoán tùy ý.
- Dị ứng, cấm ăn, nguyên liệu hỏng/hết hạn và sơ chế không an toàn không được đề xuất thay thế tự động.
- Số lượng không biết khác với số lượng 0 và khác vô hạn.
- Hai công thức cùng cần 1 loại nguyên liệu phải cạnh tranh trên cùng tồn kho, không tự nhân đôi lượng đã có.
- Món có thể thay đổi lượng nhưng không nhất thiết thay đổi thời gian nấu tuyến tính; thời gian và dung tích nồi/chảo là ràng buộc riêng.
- Mọi con số lượng mua phải phân biệt lượng ăn được, lượng nguyên liệu thô cần mua, mức hao hụt và quy cách bán.
- Thông tin nơi mua là gợi ý loại cửa hàng hoặc nguồn dữ liệu đã kiểm chứng; không đảm bảo hàng còn hay sạch chỉ dựa nhãn quảng cáo.

## 5. Đề xuất chỉ số nghiệm thu
K1: 30/30 công thức thử nghiệm không thiếu trường bắt buộc, có nguồn và trạng thái kiểm duyệt.
K2: Toàn bộ kịch bản trong `06_TEST_CASES.md` có kết quả đối chiếu chính xác.
K3: Luồng nhập nguyên liệu → chọn món → tổng hợp → hướng dẫn → export chạy trên màn hình mobile và desktop, không cần đăng nhập.
K4: Bật dữ liệu thiếu/hết quota/thiếu mạng không gây mất phiên; người dùng nhìn thấy trạng thái lỗi phù hợp.
K5: Không tự công bố kcal, nhiệt độ nấu, đánh giá cộng đồng hoặc tính an toàn khi chưa đủ bằng chứng.

## 6. Điểm cần chủ dự án quyết định (mặc định nếu chưa có phản hồi)
- Nội dung khởi đầu: món Việt gia đình dễ thực hiện; 30 món đa dạng bữa, nguyên liệu và thao tác.
- Giao diện: tiếng Việt, mobile-first; không thu thập thông tin cá nhân ở MVP.
- Kỹ thuật: React + Vite + TS, file JSON trong repo, deploy Cloudflare Pages, IndexedDB có export/import.
- Công khai = ai cũng đọc web, không có quyền sửa wiki trực tiếp. Duyệt nội dung qua PR.
- AI không gọi tại runtime ở MVP; thuật toán khớp và tính lượng offline giúp miễn phí, tái lập kết quả và giảm token.

## 7. Đồ uống và nguồn mua (phần MVP)
- Gợi ý đồ uống là tùy chọn theo bữa, món, khẩu vị và hạn chế đã khai báo; không coi nước ngọt, đồ uống nhiều đường hoặc thức uống chứa caffeine là lựa chọn mặc định tốt cho sức khỏe. Có thể bắt đầu từ nước lọc và các loại đồ uống phổ biến có công thức verified.
- Không tự động đưa nguyên liệu đồ uống vào danh sách mua; chỉ thêm khi người dùng chọn đồ uống và xác nhận khẩu phần. Khi đã chọn, đồ uống được xử lý như một recipe trong phân bổ tồn kho và shopping list để tránh trừ hai lần.
- Trong danh sách mỗi món và toàn bộ thực đơn, hiển thị `required / available_allocated / missing / unknown` riêng, không chỉ hiện lượng thiếu. Tổng hợp để mua cần các trường `needed`, `purchaseQuantity` và phần dư do quy cách bán; gợi ý nơi mua ở mức loại cửa hàng và ghi rõ chưa kiểm tra giá, tồn kho hoặc chất lượng thực tế.

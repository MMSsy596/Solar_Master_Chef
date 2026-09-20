# 06 — ACCEPTANCE / REGRESSION TESTS

Fixture test minh họa dùng nguyên liệu ảo/numeric; không phải công thức nấu đã xác minh. Tất cả quantities dưới đây cùng loại raw g, cùng lô an toàn trừ khi chỉ định khác.

| ID | Input | Expected | Owner task |
|---|---|---|---|
| Q01 | 1kg thịt có sẵn, chọn món cần 800g | Đã phân bổ 800g; còn 200g; không cần mua thịt | T06 |
| Q02 | 1kg, chọn dùng hết cho recipe base 800g | factor 1.25 cho main; seasoning review không tự nhân; min/max check | T05/T12 |
| Q03 | 1kg, món yêu cầu 1.2kg | Thiếu 200g; mua thêm/giảm khẩu phần/đổi món; không cho confirmed sufficient | T06/T12 |
| Q04 | 1kg, hai món cần 800g và 400g | Chỉ phân bổ tối đa 1kg tổng; shopping short 200g; per-dish consistent | T06/T08 |
| Q05 | Đổi món 800g thành 500g, rồi refresh | Dư 500g tính lại từ snapshot; không trừ thêm theo số lần render | T06/T10/T12 |
| Q06 | Bỏ một món khỏi menu | Phân bổ tự cập nhật, trả lượng dự trữ cho món còn lại | T06/T12 |
| Q07 | Có thịt nhưng `unknown` lượng | `needs-confirmation`; không gắn đủ 1.2kg hay mua thiếu chính xác | T06/T07 |
| Q08 | Tồn kho zero hoặc âm | zero thiếu toàn bộ; âm không qua validator | T02/T06 |
| Q09 | Đầu vào 1kg / 1000g; 1l / 1000ml | Convert chính xác; piece sang g và ml sang g khi không density -> blocked | T05 |
| Q10 | Cà chua tươi với sốt cà chua; heo vai với ba chỉ | Không gộp như cùng hàng mua nếu không có rule verified; alias heo/lợn đúng cut thì nhận | T03/T08 |
| Q11 | 200g thiếu, pack 300g | `needed=200g`, `buy=300g`, surplus purchase=100g nếu hiển thị | T08 |
| Q12 | Dị ứng ingredient có trong recipe | Loại khỏi kết quả strict, kể cả substitution chứa cùng allergen | T07 |
| Q13 | Recipe thiếu kcal + filter yêu cầu kcal chính xác | Hiển thị `unknown`/loại theo lựa chọn, không tự gắn low-calorie | T07 |
| Q14 | 4 -> 5 suất trong dải cho phép | factor 1.25 cho scalable; phần review cần xác nhận; cook time không nhân mù | T05/T09 |
| Q15 | 1 món cần chảo + 1 món cần cùng chảo | Không sắp 2 bước cook trên một chảo cùng lúc khi không có đủ dụng cụ | T09 |
| Q16 | Cycle step A->B->A | Build reject recipe verified hoặc scheduling error có thông tin | T02/T09 |
| Q17 | Xử lý gà sống / đồ ăn chín trong cùng plan | Có cảnh báo tách dụng cụ và vệ sinh, không xếp bước gây nhiễm chéo | T04/T09 |
| Q18 | Ingredient expired hoặc bảo quản không rõ | expired không phân bổ tự động; unknown storage được cảnh báo | T06 |
| Q19 | Reload sau khi chỉnh menu; export/import | Khôi phục đầy đủ, schemaVersion hợp lệ, không duplicate allocation | T10/T12 |
| Q20 | Import JSON lỗi, payload quá lớn, version chưa hỗ trợ | Từ chối có lỗi đọc được; phiên cũ không bị ghi đè | T10 |
| Q21 | Storage quota full / Incognito | Báo không lưu được, khuyến nghị export; không báo "đã lưu" sai | T10 |
| Q22 | Recipe `draft` thiếu nguồn/định lượng | Không public catalog; build validator fail nếu lẫn verified không hợp lệ | T02/T04 |
| Q23 | Người dùng không có mạng sau khi đã tải trang | Nếu cache được, chức năng cục bộ chạy; nếu không, thông báo ngoại tuyến trung thực | T13/T14 |
| Q24 | Mobile width 360px, bàn phím, back/forward, print | Giao diện không tràn; modal focus hợp lý; danh sách in không mất lượng | T11–T14 |
| Q25 | Người dùng đánh giá khi chưa login | Lưu đánh giá cá nhân, không hiển thị số sao cộng đồng do người khác tạo | T10/T13 |
| Q26 | Nhiều món có cùng ingredient nhưng stock khác lô/độ an toàn | Lô expired không dùng; không vượt từng lot; remaining per lot đúng | T06 |
| Q27 | Số người 0, âm, cực lớn hoặc quantity NaN/Infinity | Validation reject; không crash/infinite loop/NaN trong shopping | T02/T05/T06 |
| Q28 | Missing image, no store/price information | Fallback có ý nghĩa; không bịa ảnh, giá hoặc hàng tồn | T11/T13 |
| Q29 | Recipe thay đổi version khi session lưu cũ | Detect catalog mismatch và yêu cầu re-evaluate trước xác nhận, không âm thầm đổi lượng | T10/T12 |
| Q30 | Single device click mua một item 2 lần | Idempotent local checklist; không cộng quantityPurchased hai lần chỉ vì click | T10/T13 |

## Additional Phase 2 tests — chỉ mở khi có backend
- G01: A/B cùng claim item revision N -> một lệnh thành công, lệnh còn lại HTTP 409 hoặc conflict có kiểm soát.
- G02: B mua 400g trên 600g required -> partially_purchased, còn 200g; không thông báo mua đủ.
- G03: A claim batch 4 items, 1 đã claim bởi B -> 3 được claim, 1 conflict có báo riêng; server transaction semantics được đặc tả.
- G04: Người lạ không đọc nhóm private; role không được phép không sửa trạng thái; authorization kiểm tra server-side.
- G05: Retry request mạng với idempotency key -> chỉ ghi nhận một lần; audit có actor/time/version.
- G06: D1 hết hạn mức/free quota -> mã lỗi rõ, giữ draft local và không báo đồng bộ thành công, khi phục hồi phải reconcile.

## Quality gates
- Data: 100% published recipe status verified + pass schema + source references and license audit; 30 món có kiểm duyệt.
- Unit: Q01–Q18, Q26–Q27 cover pure logic; test property-based cho nonnegative, conservation, determinism nếu có thời gian.
- UI/E2E: Q01–Q06, Q19–Q25, Q28–Q30; chạy Chromium + mobile viewport, kiểm tra trên Android thật trước release.
- Security: không public keys, reject invalid imports, render user text an toàn; không phóng đại trạng thái saved/completed.
- Gate cuối: `npm ci && npm run typecheck && npm run lint && npm test -- --run && npm run build` và Playwright riêng theo package script; reviewer ghi log/commit thật, không chấp nhận lời kể.

## Extra acceptance — drink and shopping transparency
- Q31: Gợi ý nước uống khi chọn món nhưng người dùng chưa xác nhận -> không thay đổi menu, tồn kho, shopping list.
- Q32: Người dùng chấp nhận đồ uống dùng chung đường/sữa với món -> rerun allocation từ stock snapshot, tổng assigned không vượt kho.
- Q33: Shopping summary 2 món cùng dùng một loại thực phẩm -> tổng required, allocated, missing, purchase quantity và consumer IDs đối chiếu bằng cùng allocation result.
- Q34: Có lot unknown -> hiển thị unknown và không khẳng định lượng phải mua cuối cùng là chính xác.

# Cổng chất lượng và điều kiện hoàn tất

## Code / CI

Đọc scripts thật trong `package.json` thay vì giả định tồn tại. Nếu repo đã có Node/npm và workflow tương ứng, chạy tối thiểu:

```sh
npm ci
npm run typecheck
npm run lint
npm test -- --run
npm run build
git diff --check
```

Ghi rõ phiên bản runtime/branch/SHA, exit code và link CI run cho HEAD **hiện tại**. Test chạy thành công cho commit cũ không chứng minh commit mới pass. Nếu môi trường thiếu mạng hoặc dependency: báo `blocked / not verified`; không gỡ kiểm tra để làm CI xanh giả. Thử nghiệm code nên có kịch bản thất bại trước khi sửa và chạy lại sau khi sửa khi khả thi.

## Data / recipe

- Mỗi món phải có URL nguồn thực, biến thể, lượng gốc, số suất, bước làm, nguyên liệu, tình trạng nguồn và quyền sử dụng ảnh/văn bản; không sao chép nội dung dài/ảnh không có quyền.
- Dị ứng, an toàn thực phẩm, dinh dưỡng, kcal, chuyển đổi đơn vị, phần ăn được và giá: ghi nguồn có thể kiểm tra hoặc `unknown`/`needs_review` khi chưa đủ. Không bịa để hợp schema.
- T02 JSON Schema + validator phải merge/freeze trước khi AGY tạo canonical JSON; validator pass chỉ chứng minh hình dạng dữ liệu, không chứng minh công thức an toàn hoặc ngon.
- Research status tách `researched`, `reviewed`, `verified`, `published`. Chỉ reviewer có căn cứ mới xác nhận recipe; không theo đuổi chỉ tiêu 30 món bằng cách gắn nhãn giả.

## Domain / logic

Kiểm thử ít nhất: tồn kho không rõ khác 0; 1 kg thịt chọn món 800 g còn 200 g; cần 1,2 kg báo thiếu 200 g hoặc giảm suất; không phân bổ quá lượng có; sửa danh sách món phải tính lại từ snapshot; đơn vị khác loại không tự quy đổi; gia vị và thời gian/nhiệt độ không nhân tuyến tính mù; đồ uống là gợi ý không tự đưa vào giỏ; dị ứng phải chặn/gắn cảnh báo rõ.

## Docs và review

Đối chiếu link/path, tránh file trùng chức năng hoặc tuyên bố việc chưa kiểm chứng. PR nêu task/Issue, owner, diff, commit, test kết quả thực, thiếu sót, rủi ro/migration/rollback khi áp dụng. `done` chỉ sau khi **merge vào main + acceptance được xác nhận**; nếu còn PR draft thì `review` hoặc `blocked`.

## Báo cáo số liệu

Không suy diễn `100%`, `PASS`, `published`, `verified` từ báo cáo miệng. Trích dẫn đúng PR, run và SHA; không xác nhận thay cho reviewer khác. Bằng chứng không đủ → giữ trạng thái chờ và nêu bước kiểm tra tiếp theo.

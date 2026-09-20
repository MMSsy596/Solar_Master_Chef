# SMC — Batch C: hồ sơ nghiên cứu món #21–30

**Khảo cứu và rà soát:** 20/09/2026. **Phạm vi:** tài liệu nghiên cứu độc lập, không chỉnh `content/`, schema, nguồn ứng dụng, board hay batch A/B. **Trạng thái:** 10/10 hồ sơ có URL; 8 `needs_review`, 2 `blocked`, 0 `verified`. Mọi phép chuẩn hóa, nhân suất, giỏ hàng và thông tin dinh dưỡng đều **chưa được duyệt**.

## 1. Danh mục và mức sẵn sàng

| # | ID món đề xuất | Món / biến thể đúng nguồn | Suất ghi trong nguồn | Trạng thái | Trở ngại chính |
|---:|---|---|---|---|---|
| 21 | `canh-mong-toi-tom` | Canh mồng tơi với tôm tươi | 2 người | `needs_review` | Tôm tính theo con, gia vị từng bước cần kiểm tra lại |
| 22 | `goi-cuon-tom-thit` | Gỏi cuốn tôm và thịt luộc, cách 1 | Không ghi | `needs_review` | Thiếu rau và suất, ăn nguội cần QA |
| 23 | `com-ga-xe` | Cơm gà Hội An có thịt xé | 4–5 người | `needs_review` | Một con gà chia nhiều thành phần; yield/nước dùng |
| 24 | `bun-thit-xao` | Bún thịt xào miền Tây | 4–5 người | `needs_review` | Thiếu lượng bún/sốt/đồ chua, xác định dầu hào |
| 25 | `bun-dau-mam-tom` | Bún đậu mắm tôm với thịt và chả cốm | 4–6 người | **`blocked`** | Nhãn và an toàn mắm tôm/chả cốm, lượng chưa chuẩn hóa |
| 26 | `dau-phu-chien-sa` | Công thức 1: đậu hũ chiên sả | 2 người | `needs_review` | Khối lượng miếng đậu, dầu thực dùng, thiết bị |
| 27 | `sua-chua-hoa-qua` | Sữa chua dầm hoa quả | Nguồn ghi 1 người | **`blocked`** | Lượng trái cây quá lớn so với suất ghi; yield không rõ |
| 28 | `che-dau-xanh` | Chè đỗ đãi từ đậu xanh nguyên hạt | 4–5 người | `needs_review` | Tỷ lệ nước chưa rõ đơn vị, hao hụt vỏ |
| 29 | `sinh-to-chuoi` | Công thức 1: sinh tố chuối cơ bản | 2 người | `needs_review` | Trọng lượng chuối sau bóc và đá |
| 30 | `nuoc-chanh` | Công thức 1: chanh pha truyền thống | Không ghi | `needs_review` | Loại/cỡ chanh, nước cốt, đá, số ly |

**Quy tắc dữ liệu:** Các số dưới đây chỉ mô tả đúng *công thức nguồn cụ thể*; không ghép số giữa các biến thể. `unknown` không phải 0. Không chuyển trái/cây/con/bìa/hộp/nắm/muỗng sang g hoặc ml nếu chưa có hệ số đã đo và duyệt. Lượng dầu rót vào chảo khác dầu hấp thụ vào món. Gà nguyên con → thịt xé, tôm sống → tôm chín và đậu trắng → đậu chiên là **chuyển trạng thái/yield**, không phải các nguyên liệu mua thêm. Không có dữ liệu để tính kcal, nhãn 'ít calo/tốt cho sức khỏe' hoặc quy định hạn dùng riêng: `nutrition_verified=false`, `kcal=unknown`, `shelf_life_days=unknown`.

**Provenance và bản quyền:** Truy cập các URL công thức ngày **20/09/2026**. Dữ liệu bên dưới là ghi chép dữ kiện và diễn giải mới, không chép hướng dẫn/ảnh. Chưa có giấy phép tái sử dụng ảnh hoặc nội dung của tất cả nguồn: `image=none`, `image_reuse_permission=unconfirmed`, `text_reuse_permission=unconfirmed`. Ngày đăng/tác giả không hiển thị hoặc chưa đối chiếu được phải để `unknown`. VnExpress bảo lưu quyền nội dung; không được mặc định lấy ảnh. Nguồn thương mại không là bằng chứng y khoa/dinh dưỡng.

## 2. Hồ sơ từng món

### 21 — `canh-mong-toi-tom`: canh mồng tơi tôm tươi

- **Nguồn S21:** Điện máy XANH, “Cách nấu canh mồng tơi nấu tôm tươi…”, công thức/hình chia sẻ từ **Nguyễn Tám**, biên tập **Nguyễn Thị Bích Phượng**, đăng **03/05/2021**: https://www.dienmayxanh.com/vao-bep/cach-nau-canh-mong-toi-nau-tom-tuoi-thanh-mat-sieu-don-gian-09728 . Rà soát lại trang đầy đủ ngày 20/09/2026; thông tin cũ chỉ xem được trích đoạn đã được thay bằng kiểm tra nội dung trực tiếp. **Nguồn đối chiếu, không trộn công thức:** https://www.dienmayxanh.com/vao-bep/cach-nau-canh-mong-toi-nau-tom-kho-thom-ngon-thanh-dam-cho-12447 dùng **tôm khô**, không phù hợp thay tôm tươi. Quyền ảnh/văn bản cả hai: chưa xác nhận.
- **Suất và lượng gốc:** 2 người; **4 con tôm tươi** (không có g/con hoặc khối lượng thịt sau bóc), **200 g rau mồng tơi**, **1 nhánh “hành ngò”** (cần tách danh tính), **1 muỗng canh dầu ăn**, nước nấu **1 lít**. Danh sách ghi lượng gia vị chung chung nhưng **bước ướp ghi mỗi loại 1 muỗng cà phê đường, muối, bột ngọt, hạt nêm, tiêu; bước nêm nước thêm 1 muỗng cà phê hạt nêm, 1 muỗng canh đường, 1 muỗng cà phê muối, 1/5 muỗng cà phê tiêu**. Đây là ghi nhận nguồn, **chưa phê duyệt** vì liều gia vị đáng kiểm tra với 4 con tôm; không biến thành khuyến nghị thêm muối/đường khi chưa thử và đối chiếu.
- **Thiết bị/quy trình:** rổ, dao/thớt riêng, nồi/chảo, bếp, dụng cụ định lượng. Nhặt/rửa rau; nguồn hướng dẫn **bỏ đầu, chân và vỏ tôm, băm/cắt tôm**; tách dụng cụ tôm sống và rau. Ướp tôm **15 phút** theo nguồn, xào tôm khoảng **3 phút**, thêm 1 lít nước và nấu rau. Thời gian đầu bài **chuẩn bị 10 phút + chế biến 5 phút** không bao gồm rõ 15 phút ướp, do đó `elapsed_time=unknown`.
- **Dị ứng/an toàn/bảo quản:** giáp xác (tôm), nhãn hạt nêm cần rà soát. Tôm phải chín, không để nước từ tôm sống nhiễm vào rau và phần ăn [FS1–FS3]. Đồ chín chia hộp nông/làm lạnh đúng nguyên tắc; không tự công bố số ngày lưu món.
- **Chưa rõ và duyệt:** nguồn không định nghĩa quy cách tôm lúc **mua** (đầu/vỏ có sẵn, giống/cỡ), số g thịt tôm, rau cân trước/sau nhặt, “hành ngò”, liều gia vị hợp lý. **`needs_review`**, nguồn công thức rõ nhưng có mâu thuẫn thời gian/gia vị.

### 22 — `goi-cuon-tom-thit`: gỏi cuốn tôm thịt

- **S22a — nguồn chính:** Gofood, “4 cách làm gỏi cuốn tôm thịt…”, **chỉ cách số 1: tôm và thịt luộc**, người đăng theo trang Gofood, không ghi rõ tác giả cá nhân, **07/10/2024**: https://gofood.vn/tin-tuc/cach-lam-goi-cuon-tom-thit.html . **S22b — đối chiếu:** Điện máy XANH https://www.dienmayxanh.com/vao-bep/mach-ban-cach-lam-goi-cuon-tom-thit-thom-ngon-cho-ngay-tet-00439 ; khẩu phần ghi **4 người** của S22b **không áp dụng** cho S22a; tác giả/ngày của S22b chưa xác minh. Cả hai chưa xác nhận quyền ảnh/văn bản.
- **Lượng gốc S22a:** thịt heo **300 g sống**, tôm **300 g sống**, bún tươi **200 g**, bánh tráng **10 lá**, rau sống/hẹ/tỏi/ớt/chanh kèm theo chưa đủ số lượng. Nước chấm riêng của S22a: **2 thìa cà phê đường + 2 thìa cà phê nước + 3 thìa cà phê nước cốt chanh + 5 thìa cà phê nước mắm**; tỏi/ớt không có số lượng. Số suất = `unknown`; 10 lá không xác nhận chính xác số cuốn hoặc số người. Khối lượng tôm sau bóc/luộc và thịt sau luộc chưa có.
- **Thiết bị và quy trình:** 2 nồi hoặc luộc từng mẻ, khay làm nguội nhanh, thớt/dao tách sống–chín, rổ rửa rau, khay cuốn, bát sốt, nhiệt kế. Sơ chế tôm/thịt sống ở khu riêng; nguồn hướng dẫn bỏ vỏ tôm và luộc các loại đạm; để phần đã chín nguội an toàn hoặc giữ lạnh trước khi đặt cạnh rau/bún; rửa rau; pha sốt; cuốn sát giờ ăn. Không dùng riêng thời gian luộc nguồn làm chứng cứ đã chín: kiểm tra theo [FS1]. Không khuyến khích rửa thịt sống làm bắn dịch lên khu ăn ngay.
- **Dị ứng/an toàn:** giáp xác (tôm), cá (nước mắm); các loại tương/bánh/nước chấm thay thế có thể thêm đậu nành/đậu phộng/lúa mì/mè theo SKU, **không gắn cờ khi chưa dùng**. Rau ăn sống và thực phẩm đã chín phải tránh nhiễm từ thịt/tôm sống; rửa rau đúng [FS2]. Giữ lạnh ≤4°C và hạn chế để ngoài theo [FS3]; **không dùng số giờ bảo quản/kcal tự công bố của bài thương mại như số liệu đã kiểm định**.
- **Uncertainties:** loại thịt/cut, rau và lượng, bún trạng thái đóng gói, số suất, cỡ bánh, yield và khả năng phục vụ ăn nguội. `needs_review`.

### 23 — `com-ga-xe`: cơm gà Hội An có gà xé

- **S23:** **Bùi Thủy**, VnExpress Cooking, **01/02/2021**: https://vnexpress.net/doi-song-cooking-com-ga-hoi-an-4298407.html . Bài có bản quyền, không tái sử dụng lời văn/ảnh.
- **4–5 người; đầu vào nguồn:** **1 con gà 1,5–1,6 kg sống**, muối hạt **1 thìa canh** cho luộc, gừng **1 củ nhỏ**, nghệ **1 củ nhỏ hoặc 1/4 thìa cà phê bột nghệ**, hành khô **3–4 củ**. Gạo tẻ **200 g khô**, gạo nếp **1 nắm khô**, hành tây **1 củ**, đu đủ xanh và cà rốt **mỗi loại 1 chén sau bào**, dầu ăn **1 thìa canh** cho cơm, lá dứa **1–2 lá**. Phần trộn dùng **2 chén thịt gà đã luộc, xé từ chính con gà nêu trên** — KHÔNG cộng thêm 2 chén thịt mua. Sốt trộn phần gà có nước mắm, đường, nước chanh **mỗi loại 1/2 thìa canh**, tiêu **1/2 thìa cà phê**, tỏi **2 tép**; nước dùng, rau răm và các phần topping/sốt khác chưa đủ g để chuẩn hóa.
- **Thiết bị và luồng:** nồi luộc gà, chảo đảo gạo, nồi cơm điện, dao/thớt riêng, bát trộn, nhiệt kế. Luộc gà và **kiểm tra phần dày nhất đạt 74°C** [FS1] trước khi chặt/xé, để nguội an toàn; sử dụng nước luộc hợp vệ sinh để nấu gạo theo lượng chưa xác định; rửa rau và trộn phần gà chín trên thớt sạch; topping nội tạng chỉ thêm khi lựa chọn và đã QA. Không khuyến khích rửa gà sống làm bắn nước.
- **Dị ứng và bảo quản:** cá nếu dùng nước mắm; rà soát gia vị đóng gói. Gà chín/cơm chín làm lạnh kịp trong hộp nông [FS3]; cơm chín để ngoài lâu có nguy cơ *Bacillus cereus*, hâm lại không thay cho bảo quản đúng [FS4]. Không suy kcal theo con gà nguyên xương.
- **Chưa rõ:** gà nguyên con bao nhiêu thịt/da/xương sau nấu; 2 chén quy g, nước dùng, nắm gạo, biến thể có lòng/topping. `needs_review`.

### 24 — `bun-thit-xao`: bún thịt xào miền Tây

- **S24:** **Bùi Thủy**, VnExpress Cooking, **18/07/2023**: https://vnexpress.net/doi-song-cooking-bun-thit-xao-4630855.html . Không tái bản ảnh/văn bản.
- **4–5 người; định lượng:** thịt heo **nạc dăm sống 500 g** (không được tự đổi thành nạc vai/ba chỉ), giá **250 g**, sả **2 cây**, tỏi **1 củ**, hành tây **1 củ**, hành lá **1 bó**. **Dầu hào là thành phần của món gốc/ướp, không chỉ là biến thể**; số lượng dầu hào chưa chuẩn hóa và phải tra nhãn. Bún tươi, rau thơm, lạc rang, nguyên liệu **đồ chua (cà rốt/củ cải trắng)** và các gia vị/đường/nước chấm khác không có đủ lượng để lập giỏ. Bài nêu tỷ lệ nước mắm : giấm : đường : nước **1 : 1 : 1 : 5**, nhưng **không có tổng thể tích**; không suy ra ml. Đồ chua là một thành phần chuẩn bị riêng, không tự động định lượng theo món khác.
- **Thiết bị và luồng:** chảo/bếp, dao/thớt sống–chín riêng, rổ rau, chén nước chấm, nhiệt kế; thịt được thái/ướp khoảng **20–30 phút** rồi xào chín. Nguồn **có xào giá**, không mô tả giá sống trong phiên bản gốc; rửa và chuẩn bị rau và đồ chua vệ sinh, chuẩn bị bún ăn được theo sản phẩm, xếp riêng rau/bún và thịt đã chín rồi thêm sốt.
- **Dị ứng/an toàn:** cá (nước mắm), lạc (nếu dùng), **nhuyễn thể có thể có trong dầu hào theo nhãn**, lúa mì/đậu nành và các dị nguyên khác phụ thuộc SKU. Không gắn cờ 'không dị ứng' khi dầu hào không rõ nhãn. Thịt nguyên miếng tham chiếu 63°C + nghỉ 3 phút, thịt xay 71°C nếu có thay đổi hình thức [FS1]. Nếu đổi giá đã xào sang giá sống phải kiểm tra rủi ro riêng [FS2]. Thành phần đã trộn chưa có hạn dùng riêng.
- **Chưa rõ:** chính xác từng gia vị trong ướp, dung tích sốt, lượng bún/đồ chua/lạc/rau, cut nếu thay thịt, nhãn dầu hào. `needs_review`.

### 25 — `bun-dau-mam-tom`: bún đậu mắm tôm

- **S25a — nguồn chính:** **Bùi Thủy**, VnExpress Cooking, **17/05/2025**: https://vnexpress.net/doi-song-cooking-bun-dau-mam-tom-ha-noi-4886948.html . **S25b — đối chiếu:** VietNamNet https://vietnamnet.vn/cach-lam-bun-dau-mam-tom-chuan-vi-don-gian-tai-nha-2266902.html , trang hiển thị tên **Hạnh Nguyên** nhưng cần kiểm tra vai trò tác giả/ngày đăng trước ghi metadata cuối; lượng của S25b không cộng vào S25a. Cả hai chưa có quyền dùng ảnh/văn bản.
- **4–6 người; lượng từ S25a:** **8 bìa đậu phụ** (g/bìa không rõ), **800 g bún đồng xu**, **400 g thịt chân giò bỏ xương sống**, **300 g chả cốm** (chưa rõ sống/đã chín và nhãn); mắm tôm, quất/chanh, rau tía tô/kinh giới/dưa chuột/dầu mỡ cùng topping có lượng chưa đủ. Phần hướng dẫn nước chấm trong S25a ghi **2 thìa canh mắm tôm, 1/2–1 thìa đường (loại thìa của đường cần đối chiếu), 1 thìa cà phê rượu trắng**, thêm quất/chanh và có thể mỡ nóng: đây là dữ kiện nguồn, **không phải quy trình được chứng minh khử khuẩn**. S25b dùng mức mắm khác (ví dụ 50 g); tuyệt đối không lấy để điền S25a. Nem rán/lòng heo là **topping lựa chọn**, không tự thêm vào giỏ.
- **Thiết bị/quy trình:** nồi luộc chân giò, chảo chiên đậu/chả, khay ráo dầu, bát sốt, thớt riêng, nhiệt kế. Làm chín thịt/chả theo hình thức sản phẩm và [FS1], chuẩn bị đậu/bún/rau sạch. **Chưa đưa bước pha/ăn mắm tôm thành hướng dẫn an toàn cho website** khi SKU, thành phần, hướng dẫn dùng sống/chín và điều kiện bảo quản chưa được đối chiếu.
- **Rủi ro/dị ứng/bảo quản:** đậu nành trong đậu phụ; mắm tôm có thể chứa giáp xác, xác định theo nhãn thực tế; chả cốm/nem và gia vị phải kiểm tra lúa mì/trứng/sữa/cá/đậu nành... theo SKU. **Không khẳng định rượu, dầu nóng, đường, khuấy bọt bảo đảm tiêu diệt vi sinh vật**. Người kiểm duyệt an toàn thực phẩm phải xét đúng SKU nhà sản xuất, quy trình và đối tượng sử dụng. Bảo quản từng thành phần theo nhãn và [FS2–FS3], không đặt hạn dùng cho mẹt đã kết hợp.
- **Chặn:** SKU và độ an toàn mắm tôm; trạng thái nấu của chả cốm; g/bìa, lượng rau/chanh/dầu; lượng đường dùng thìa nào. `blocked` cho xuất bản, dù bài công thức có số liệu một số thành phần.

### 26 — `dau-phu-chien-sa`: đậu phụ chiên sả

- **S26:** Điện máy XANH, bài hai cách làm đậu chiên sả/chiên trứng muối; **chỉ công thức số 1**: https://www.dienmayxanh.com/vao-bep/2-cach-lam-dau-hu-chien-sa-ot-va-chien-trung-muoi-thom-ngon-01930 . Người đóng góp **Quỳnh Phạm**, biên tập **Lương Thị Thanh Trúc**, cập nhật **08/03/2024**. Không dùng ảnh/nội dung gốc.
- **2 người; công thức 1:** **4 miếng đậu phụ**, **2 cây sả**, **100 ml dầu ăn cho phần chiên sả trong chảo**, **1 thìa cà phê muối**, **1/3 thìa cà phê tiêu**. Nguồn còn có thao tác xịt dầu lên đậu nhưng lượng xịt **unknown**; 100 ml dầu cấp vào chảo **không phải dầu đã ăn hết**. Tuyệt đối không nhập trứng muối/bột/đậu định lượng từ công thức số 2.
- **Thiết bị/quy trình:** dao/thớt, chảo + bếp phi phần sả thái sợi, **nồi chiên không dầu** cho đậu ướp sả băm/muối/tiêu, dụng cụ gắp và khay. Bài dùng **170°C/20 phút** làm *cài đặt thiết bị trong bài*, không phải nhiệt độ lõi áp dụng toàn bộ máy; muốn chỉ dùng chảo phải viết/thử biến thể riêng. Giữ đậu ráo trước khi gặp dầu nóng để giảm bắn dầu.
- **Dị ứng/bảo quản/chưa rõ:** đậu nành; nước tương nếu chọn ăn kèm có thể thêm lúa mì theo nhãn. Giữ lạnh theo nhãn đậu và nguyên tắc [FS3]; chưa có hạn dùng món riêng. Cần xác minh g/miếng, dầu hấp thụ, lượng dầu xịt và khả năng dùng thiết bị thay thế. `needs_review`.

### 27 — `sua-chua-hoa-qua`: sữa chua dầm hoa quả

- **S27:** Điện máy XANH: https://www.dienmayxanh.com/vao-bep/cach-lam-sua-chua-dam-hoa-qua-thom-ngon-mat-lanh-cho-ngay-he-17696 . Người đóng góp **Uyen To Le**, biên tập **Võ Thị Khánh Hòa**, cập nhật **26/10/2025**. Chưa có quyền ảnh/văn bản.
- **Nguồn ghi '1 người', danh sách nguyên liệu:** sữa chua có đường **1 hộp** (g/hộp chưa biết), **1/2 trái dưa hấu**, **8 quả nho**, **1 quả xoài**, **1 quả thanh long**, **1 quả táo**, **1 quả lê**, **2 thìa canh sữa đặc**, **4 thìa canh siro dâu tằm**, **2 thìa cà phê hạt é**; nguồn cho phép thay hạt chia. Không tự coi từng quả là một suất hoặc tự chia 4–6 người.
- **Thiết bị/luồng:** rửa vỏ trái cây dưới nước ngay cả khi sẽ gọt, rổ/dao thớt sạch, bát/ly, tủ lạnh. Gọt bỏ phần không ăn, cắt trái cây, làm lạnh hợp vệ sinh, trộn sữa chua/sữa đặc/siro sát giờ ăn. **Nguồn hướng dẫn ngâm 2 thìa cà phê hạt é trong 4 thìa canh siro dâu tằm** (có lựa chọn chất lỏng thay thế), nhưng **thời gian ngâm và mức trương nở chưa được xác nhận**; hạt chia là lựa chọn thay thế cần thông tin riêng. Bài có bước làm lạnh trái cây 15–20 phút, nhưng nhiệt độ/kết quả không được thẩm định; tuân thủ [FS2–FS3] trước tiên.
- **Dị ứng/an toàn:** sữa (sữa chua + sữa đặc); siro và hạt phụ thuộc nhãn. Trái cây đã cắt/bản trộn bảo quản lạnh ≤4°C khi không ăn ngay [FS2–FS3], không đưa hạn dùng riêng khi thiếu dữ liệu. Không tự gắn nhãn ít kcal/tốt sức khỏe.
- **Chặn định lượng:** 1 suất ghi trong bài bất thường so với tổng trái cây; chưa rõ g/hộp, g sau gọt, thể tích cuối và chia suất. Chỉ tạo biến thể đã cân thực tế và được duyệt trước khi đưa vào scaling, dinh dưỡng hay giỏ. `blocked`.

### 28 — `che-dau-xanh`: chè đỗ đãi từ đậu xanh

- **S28:** **Bùi Thủy**, VnExpress Cooking, **02/07/2024**: https://vnexpress.net/doi-song-cooking-che-do-dai-ha-noi-nau-theo-loi-xua-4765240.html . Không sao chép ảnh/văn bản.
- **4–5 người; đầu vào:** đậu xanh **nguyên hạt còn vỏ khô 200 g**, đường **200 g**, muối tinh **1/4 thìa cà phê**. Bài đề cập tỷ lệ đậu:nước **1:3 hoặc 1:4** nhưng chưa xác định rõ tỷ lệ khối lượng hay thể tích: `water_ml=unknown`, KHÔNG diễn giải thành 600–800 ml. Hương chuối/vanilla phải là loại dùng thực phẩm nếu lựa chọn; trân châu/dừa nạo/thạch đen chỉ là topping **tùy chọn**, không nhập công thức trân châu khác trong cùng bài.
- **Thiết bị/quy trình:** tô ngâm, rổ đãi vỏ, nồi ninh, vá/nghiền và nồi sên. Ngâm/đãi khoảng **3–4 giờ**, nấu chín mềm theo lượng nước đã xác nhận, nghiền và sên với đường; không coi thông tin “55 phút” của bài đã tính cả thời gian ngâm. Giữ lạnh phần không dùng kịp theo [FS3].
- **Dị ứng/chưa rõ:** đậu xanh là họ đậu nhưng **không tự đánh đồng với dị ứng đậu nành/đậu phộng**; topping có nhãn riêng. Yield từ 200 g đậu còn vỏ, lượng nước, số suất thực dùng cần duyệt; không gán kcal ước tính từ bài. `needs_review`.

### 29 — `sinh-to-chuoi`: sinh tố chuối

- **S29:** Điện máy XANH, bài tập hợp nhiều cách làm: **chỉ công thức số 1 “Sinh tố chuối”**, biên tập **Lê Nguyễn Thu Hương**, cập nhật **25/01/2024**: https://www.dienmayxanh.com/vao-bep/sinh-to-chuoi-bo-duong-dep-da-01006 . Không tái sử dụng ảnh/văn bản hoặc tuyên bố sức khỏe trong tiêu đề.
- **2 người; công thức số 1:** chuối tươi **2 trái** (g ruột chuối `unknown`), sữa tươi **không đường 100 ml**, sữa đặc **3 thìa cà phê**, đường **1 thìa canh**, đá viên **ít / `unknown`**. Không lấy sữa chua, bơ, xoài, sô-cô-la hoặc nguyên liệu của các cách còn lại.
- **Thiết bị/quy trình:** máy xay thực phẩm, dao/bát/ly sạch; vệ sinh vỏ trước bóc, bóc vỏ/cắt chuối, xay với sữa/đường/đá. Bài đề xuất xay **3–5 phút**; phải kiểm tra theo máy/dung tích thực tế, không gắn thành thời gian bảo đảm an toàn. Đá làm từ nước uống được.
- **Dị ứng/bảo quản:** sữa từ cả sữa tươi và sữa đặc; kiểm tra phụ gia theo SKU. Giữ sữa lạnh [FS3], pha sát giờ uống; không công bố hạn dùng hay kcal. **Đây là đồ uống chỉ gợi ý tùy chọn**: không tự thêm chuối/sữa/đường vào giỏ nếu người dùng chưa chọn món và số suất. `needs_review` vì g/chuối, lượng đá, thể tích/yield thành phẩm chưa rõ.

### 30 — `nuoc-chanh`: nước chanh truyền thống

- **S30:** Hlstar – Gia dụng Hải Long, “10 công thức làm nước ép chanh…”, **chỉ cách số 1: nước chanh truyền thống**, tác giả hiển thị **Support**, đăng **02/04/2025**: https://giadunghlstar.vn/blogs/kien-thuc/10-cong-thuc-lam-nuoc-ep-chanh-don-gian-tai-nha . Trang thương mại, không dùng tuyên bố lợi ích sức khỏe làm bằng chứng; quyền ảnh/văn bản chưa rõ.
- **Định lượng nguồn:** **2 quả chanh** (bài ước **khoảng 50 ml nước cốt**, không phải quy tắc 2 quả = 50 ml); **200 ml nước uống được**, **2 thìa cà phê đường *hoặc* 2 thìa cà phê mật ong**, đá **không định lượng**. Không rõ chanh xanh/chanh vàng, số ly, số suất và thể tích thành phẩm. Không mua đồng thời đường lẫn mật ong cho một lựa chọn thay thế.
- **Thiết bị/quy trình:** dao/dụng cụ vắt/rây tùy chọn, bình/ly/muỗng sạch; rửa chanh, vắt lọc hạt, hòa nước và chất tạo ngọt đã chọn, thêm đá uống được, dùng sát lúc pha. Không tự thêm gừng/dứa/siro từ các biến thể khác.
- **Dị ứng/an toàn/bảo quản:** thành phần gốc cần đối chiếu bao bì, không mặc định không dị ứng. Nếu chọn mật ong, **không dùng cho trẻ dưới 12 tháng** [FS5]. Vệ sinh đá và nước uống, làm lạnh nếu chưa dùng [FS2–FS3]. Đồ uống chỉ gợi ý, **không tự đưa vào giỏ**; chưa có số suất và quy cách cỡ quả, `needs_review`.

## 3. Nguồn đối chiếu an toàn thực phẩm — không phải dữ liệu kcal/định lượng món

- **FS1 FoodSafety.gov / USDA:** https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures ; gà **74°C**, thịt heo nguyên miếng **63°C và nghỉ 3 phút**, thịt xay **71°C**; tôm chín khi thịt trắng đục/ngọc trai, **không lấy mức của cá áp cho tôm**. Truy cập 20/09/2026.
- **FS2 FDA — rau quả:** https://www.fda.gov/food/buy-store-serve-safe-food/selecting-and-serving-produce-safely ; rửa dưới nước chảy, không dùng xà phòng, tách khỏi thịt/hải sản sống, lưu ý rau/giá sống. Truy cập 20/09/2026.
- **FS3 USDA FSIS — leftovers:** https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/leftovers-and-food-safety ; làm lạnh đồ dễ hỏng ở **≤4°C**, cho vào tủ trong **2 giờ**, hoặc **1 giờ khi nhiệt độ môi trường >32°C**; dùng hộp nông làm lạnh nhanh. Đây là nguyên tắc chung, **không suy ra số ngày an toàn của món sống–chín đã trộn**. Truy cập 20/09/2026; URL nguồn chính có thể chặn truy cập tự động, nội dung đối chiếu qua mục USDA tìm kiếm.
- **FS4 CDC — Bacillus cereus liên quan cơm:** https://www.cdc.gov/mmwr/preview/mmwrhtml/00025744.htm ; cơm đã nấu không được để nhiệt độ phòng lâu, hâm lại không bảo đảm loại hết độc tố có sẵn. Truy cập 20/09/2026.
- **FS5 CDC — mật ong và trẻ sơ sinh:** https://www.cdc.gov/botulism/prevention/index.html ; không dùng mật ong cho trẻ dưới 1 tuổi. Truy cập 20/09/2026.
- **FS6 FDA — nhóm dị nguyên chính:** https://www.fda.gov/food/nutrition-food-labeling-and-critical-foods/food-allergies ; tên nguyên liệu chỉ là tín hiệu ban đầu, phụ gia/nhãn và nhiễm chéo cần đánh giá theo sản phẩm. Quy định tham khảo Hoa Kỳ **không thay kiểm duyệt áp dụng tại Việt Nam**. Truy cập 20/09/2026.

## 4. Giao AGY — đối chiếu ID với PR #5 sau T02

**Tài liệu AGY đang là đề xuất chưa duyệt:** https://github.com/MMSsy596/Solar_Master_Chef/pull/5 , `docs/research/ingredient-dictionary-proposal.md`. Không tạo hệ ID Việt song song: dùng các ID ứng viên tiếng Anh của AGY dưới đây **chỉ khi xác định đúng dạng/cut/trạng thái**. `purchaseGroupId=self` trong đề xuất AGY không có nghĩa tất cả trạng thái dùng chung một mục mua. **Chưa có ID canonical và schema T02 chưa frozen.**

| Dữ liệu Batch C | Ứng viên AGY phù hợp | Phần cần xử lý |
|---|---|---|
| Rau mồng tơi #21 | `malabar-spinach-fresh` | khối lượng trước/sau nhặt |
| Tôm tươi #21/#22 | `shrimp-whole-shell-on-raw` **nếu thực mua nguyên vỏ**; `shrimp-peeled-raw` nếu mua bóc vỏ | nguồn xác nhận bước bóc vỏ, nhưng dạng **mua** chưa rõ; `shrimp-peeled-cooked` là đầu ra nấu, KHÔNG mua thêm; 4 con không đổi g |
| Gà #23 | **đề xuất mới `chicken-whole-raw`** | AGY mới có `chicken-meat-raw`, không đồng nhất thịt gà với **gà nguyên con** 1,5–1,6 kg; `chicken-shredded-cooked` là đầu ra lấy từ cùng con |
| Gạo #23, đậu xanh #28 | `rice-regular-dry`; `rice-glutinous-dry`; `mung-bean-whole-dry` | không đồng nhất gạo khô/cơm, đậu nguyên hạt/đã cà; yield cần đo |
| Bún #22/#24/#25 | `rice-vermicelli-fresh` **khi xác minh cùng sản phẩm**, còn bún đồng xu cần so bao bì | không đổi bún khô sang tươi, không gộp chỉ vì tên gần giống |
| Bánh tráng, đậu phụ | `rice-paper-dry`; `tofu-plain` | `tofu-fried` là đầu ra nếu chiên tại bếp, không tự động mua đậu chiên; bìa/miếng chưa ra g |
| Heo #22/#24/#25 | #22 cut chưa rõ; **đề xuất mới `pork-nac-dam-raw`** #24; **`pork-hock-boneless-raw`** #25 | nạc dăm ≠ nạc vai `pork-shoulder-raw` ≠ ba chỉ `pork-belly-raw`; không ép alias |
| Sả/tỏi/gừng | `lemongrass-fresh`; `garlic-fresh`; `ginger-fresh` | cây/củ/tép chưa đổi g |
| Mắm tôm #25 | `fermented-shrimp-paste` | chỉ định danh ứng viên; SKU, an toàn, nhãn giáp xác vẫn **blocked** |
| Sữa chua #27 | **đề xuất mới `yogurt-dairy-sweetened`** | AGY có `yogurt-dairy-plain` nhưng không được tự đồng nhất sản phẩm có đường; g/hộp chưa rõ |
| Chuối, đường, nước, chanh #29/#30 | `banana-fresh`, `water-potable`; `sugar-white-granulated` **nếu thật dùng đường trắng**; `lime-fresh`/`lemon-fresh` **chỉ khi chốt loại chanh** | cân phần ruột chuối; không tự chọn lime thay lemon; đường/mật ong là alternatives |
| Các thứ còn thiếu trong 41 ID AGY | **ứng viên mới cần xét**: `fish-sauce`, `oyster-sauce`, `cha-com`, sữa tươi, sữa đặc, siro dâu tằm, hạt é/chia, các trái cây, rau thơm, dầu, gia vị, chất tạo ngọt | mỗi loại cần danh tính, trạng thái, SKU/dị nguyên, unit và group phù hợp; tên ở đây chưa phải ID đã duyệt |

**Cơ chế nhập liệu đề nghị:** bảo lưu `original_quantity`, `original_unit`, `source_ref`, `purchase_form`, `input_or_derived`, `optional_or_alternative`, `quantity_verified=false` khi chuyển qua schema đã được chốt; không định nghĩa trường schema thật ở đây. Những lượng chưa biết giữ `unknown`; hệ thống không tính mua hoặc trừ kho từ các trạng thái đầu ra, không tự mua topping hay đồ uống. Đối chiếu alias với batch A/B trước khi ra canonical ID, và chỉ đánh dấu dị ứng sản phẩm hỗn hợp sau khi đọc nhãn đúng SKU.

## 5. QA và hành động tiếp theo

- **10 researched / 8 `needs_review` / 2 `blocked` / 0 `verified`.** Có 10 URL công thức chính và URL đối chiếu ở #21/#22/#25; nguồn an toàn thực phẩm được tách riêng, không ghép khẩu phần giữa nguồn. Không có ảnh bản quyền bên thứ ba trong repo.
- **Đã chỉnh từ bản đầu:** #21 xác nhận tôm bóc đầu/vỏ, ghi chính xác lượng gia vị được nguồn nêu nhưng cảnh báo mâu thuẫn/khả năng sai liều; #22 chép dữ kiện tỷ lệ nước chấm theo đúng biến thể; #24 sửa dầu hào là thành phần gốc, bổ sung đồ chua và ghi giá đã xào; #25 ghi lượng mắm/sốt từ nguồn nhưng KHÔNG công nhận phương pháp khử khuẩn; #27 ghi chất lỏng ngâm hạt é, giữ chặn suất; #26/#27/#29 xác nhận metadata; bảng ID chuyển sang crosswalk của AGY thay vì tự đưa ID Việt thành canonical.
- **Reviewer cần xử lý:** đối chiếu URL, thời gian, định lượng và quyền; nấu thử/cân yield và chốt suất, nhãn chất gây dị ứng; reviewer an toàn thực phẩm xác nhận riêng mắm tôm và món ăn nguội. #25 và #27 giữ `blocked` cho phát hành. Người duyệt quyết định nếu phải đổi biến thể; không tự sửa lượng để làm đẹp kết quả.
- **Phụ thuộc:** T02 schema và dictionary qua review/merge; sau đó AGY mapping vào JSON **ở PR khác**, chạy validator/CI thực, kiểm tra bản quyền, an toàn và khẩu phần trước khi nâng `verified`. Tài liệu này không phải dữ liệu production; **không tự đánh dấu T04 done hoặc merge như công thức đã kiểm duyệt**.

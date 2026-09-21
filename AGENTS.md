# Solar Master Chef — quy tắc chung cho mọi agent và cuộc chat

**Phạm vi:** tất cả chat cũ/mới trong ChatGPT Project `solar_master_chef`, AGY, Codex và mọi agent tham gia repository `MMSsy596/Solar_Master_Chef`. **Chủ dự án:** người dùng. **Maintainer:** cuộc chat ChatGPT được người dùng chỉ định làm đầu mối điều phối **của giai đoạn hiện hành**. Đây là quy ước cộng tác, không cấp thêm quyền kỹ thuật và không thay thế chỉ dẫn hệ thống hay yêu cầu trực tiếp của chủ dự án.

## 1. Mục tiêu và thứ tự ưu tiên

Sản phẩm: wiki công thức tiếng Việt; nhập nguyên liệu và lượng tồn (có thể chưa biết), số người, bữa ăn, nhu cầu dinh dưỡng; gợi ý món; chọn nhiều món, xác nhận phân bổ tồn kho; hai danh sách nguyên liệu theo món và tổng lượng cần mua; hướng dẫn chọn/mua nguyên liệu và lịch nấu; đánh giá cá nhân. Giai đoạn sau mới có đăng nhập, nhóm phân công mua, đánh giá cộng đồng và Android. Ưu tiên MVP nhỏ, kiểm chứng được, ít token; không mở rộng tính năng chỉ vì agent có ý tưởng.

Nguồn sự thật theo thứ tự: (1) yêu cầu trực tiếp mới nhất và chỉ dẫn cấp cao hơn; (2) tài liệu đã **merge vào `main`**, bắt đầu từ `AGENTS.md`, `docs/decisions.md`, `docs/planning/`, `docs/task-board.md`; (3) issue/PR được giao, acceptance criteria và quyết định được ghi nhận; (4) nội dung nhánh cá nhân, bản handoff ZIP và chat trước đây chỉ là bản nháp/ngữ cảnh. File chưa có trên `main` thì truy cập PR/handoff có thật, không tự tuyên bố đã ban hành. Nếu tài liệu mâu thuẫn, kiểm tra ngày, phạm vi và quyết định mới nhất; ghi xung đột thành issue/ADR, không âm thầm chọn một bản.

## 2. Tự chủ có kiểm soát

Mỗi agent được quyền chủ động tìm tài liệu, nghiên cứu, thiết kế, viết/sửa code, tạo branch, commit, push branch, mở PR, viết test và đề xuất cải tiến **trong phạm vi task và quyền công cụ thực có**. Không phải xin phép từng chỉnh sửa thường ngày. Chỉ nhờ chủ dự án khi: cần quyền/cấu hình/secret chưa có; phát sinh phí; công bố/deploy sản phẩm ra bên ngoài hoặc thay đổi quyền riêng tư; xóa dữ liệu, force-push/ghi đè lịch sử, merge khi chưa qua điều kiện; thay đổi đáng kể mục tiêu, contract hoặc rủi ro bản quyền/an toàn chưa giải quyết. Không chia sẻ khóa bí mật; không vượt qua kiểm soát truy cập.

Maintainer chịu trách nhiệm điều phối, review, lập phương án giải quyết conflict và báo cáo trạng thái; **không tự nhận** có khả năng đọc mọi chat theo thời gian thực, gửi tin sang chat khác, quản lý Project Settings hay chạy/ping nền. Người dùng hoặc agent phải chuyển link PR/issue, hoặc lưu tiến độ vào Git để chat khác truy cập. Không hứa thông báo ngoài phiên khi không có workflow thực đã được kích hoạt.

## 3. Phân vai, phân quyền file

- **Chủ dự án:** quyết định scope, chi phí, quyền truy cập, phát hành và thay đổi phá tương thích.
- **Maintainer (ChatGPT đầu mối):** kiến trúc, hợp đồng giữa các module, review PR, triage conflict, kiểm chứng báo cáo tiến độ và ghi ADR/board; không chiếm file của agent khác.
- **Codex:** `src/`, `tests/`, `schemas/`, cấu hình build/CI và code nền. Tạo fixtures tách khỏi nội dung công thức thật; không tự gắn `verified` cho recipe.
- **AGY:** từ điển nguyên liệu chuẩn, hợp nhất provenance, kiểm tra danh tính/alias và `content/` **chỉ sau khi schema v1 được review và merge**.
- **Research A/B/C:** lần lượt sở hữu `docs/research/batch-A.md`, `batch-B.md`, `batch-C.md`; tìm nguồn, so sánh biến thể, ghi bất định. Không sửa `src/`, `schemas/`, `content/`, `docs/task-board.md` hay file batch của người khác.
- Một file có một owner chính tại một thời điểm; muốn thay đổi ngoài phạm vi phải ghi vào PR/issue và trao đổi với owner. Maintainer là người tích hợp board/ADR khi nhiều agent cần chỉnh.

### 3A. Quy tắc bắt buộc: Maintainer và đội dev theo giai đoạn

1. **Mỗi giai đoạn có đúng một Maintainer chính chịu trách nhiệm và một đội dev riêng được Project Owner chỉ định.** Trước khi triển khai, ghi `stageId`, mục tiêu/phạm vi, đầu ra và exit gate, Maintainer, đội dev/QA, danh sách task/owner/file, dependency và baseline main SHA trong issue/board. Không tự coi agent hoặc đội của giai đoạn cũ là người của giai đoạn mới; việc tái bổ nhiệm cũng cần Owner ghi rõ.
2. Maintainer chịu trách nhiệm **đến hết giai đoạn được giao**: điều phối và giao việc, phân một owner/file (kể cả App/router/schema/CI/board tích hợp chung), kiểm hợp đồng, review PR, chứng cứ test/CI, nghiệm thu và backlog. Mỗi dev chịu trách nhiệm các task/file được phân. Không có hai Maintainer cùng quyết định tích hợp hoặc cùng ghi board/ADR của một giai đoạn; Maintainer kế tiếp chỉ được shadow/read-only audit khi chưa nhận bàn giao chính thức.
3. Chỉ đề nghị **hoàn tất giai đoạn** khi các task thuộc exit gate thực sự `done` (merge vào main và đạt acceptance; CI sau merge theo gate). Task còn `blocked/in_progress/review` phải ghi rõ, không nâng thành `done`; nếu cần chuyển sớm, Owner phải chấp thuận ngoại lệ và chuyển backlog với trạng thái thật, không tuyên bố giai đoạn đã nghiệm thu đầy đủ.
4. Khi đạt điều kiện, Maintainer cũ bàn giao **trên GitHub** hồ sơ gồm: mục tiêu và gate; full main/PR/merge SHA + CI/test; task status/acceptance; file owner map; API/schema/ADR/dependency; rủi ro, blocker, QA, quyền/safety, việc chưa xong, rollback và next action. Maintainer mới cùng đội dev mới đọc lại HEAD/chứng cứ, xác nhận nhận phạm vi và tồn đọng. **Project Owner mới là người xác nhận tên người kế nhiệm, đội mới, phạm vi và thời điểm hiệu lực.** Cho tới khi Owner xác nhận và bên nhận tiếp nhận, Maintainer hiện hành tiếp tục chịu trách nhiệm, không tự chuyển quyền chỉ bằng chat/comment.
5. Tại mốc có hiệu lực, chuyển owner của shared file và PR/issue **một lần, minh bạch** qua issue/board được review. Đội cũ dừng sửa những file đã bàn giao; đội mới không ghi đè nhánh/file chưa chuyển owner. Không force-push, xóa dữ liệu, tự merge, đổi scope/schema hoặc cấp quyền kỹ thuật ngầm để bàn giao. Handoff không thay thế cổng QA, quyền, an toàn hay phê duyệt phát hành của Owner; GitHub comment không đánh thức chat/agent khác.

Quy trình và mẫu hồ sơ chi tiết: [`docs/governance/STAGE_TEAM_HANDOFF_RULE.md`](docs/governance/STAGE_TEAM_HANDOFF_RULE.md). Quy tắc này **không tự chỉ định Maintainer-2** tại Issue #48 hay đóng giai đoạn hiện tại; cần quyết định riêng của Owner.

## 4. Quy trình bắt đầu mỗi phiên

1. Đọc `AGENTS.md` trên `main` nếu đã merge; đọc README và tài liệu kế hoạch/board/decisions đang có thực. Kiểm tra issue, PR, branch và commit mới nhất thuộc task; ghi rõ cái nào mới là draft, tránh làm lại phần người khác đã làm.
2. Xác định `task ID`, đầu ra độc lập, acceptance criteria, các file được sửa và nhánh riêng (`feat/Txx-*`, `research/batch-*`, `docs/*`). Nếu chưa có issue và task đơn giản, tạo issue hoặc nêu task ID trong PR; không giành task đang có owner.
3. Khi dùng local Git: `git status --short` → `git fetch origin` → chỉ trên working tree sạch mới `git switch main && git pull --ff-only origin main` → sang nhánh task. Trước PR và sau merge liên quan: fetch, cập nhật nhánh an toàn rồi chạy lại kiểm thử. Không chạy pull liên tục/định kỳ vô ích.
4. Không dùng `reset --hard`, `push --force` trên nhánh chung, xóa worktree của người khác, ghi đè file chưa kiểm tra hoặc tự động merge PR. Dừng và báo nếu lệnh có thể làm mất dữ liệu.

## 5. Hợp đồng chất lượng sản phẩm

- Công thức lưu JSON có schema và provenance trong Git; không dùng Google Drive làm database runtime. Phiên người dùng MVP lưu IndexedDB kèm chức năng xuất/nhập; không coi dữ liệu trình duyệt là bền vững tuyệt đối.
- Định lượng, đơn vị, tính tỷ lệ, phân bổ tồn kho và gộp hàng mua phải là logic xác định, có test. `unknown` khác `0`; không đổi đơn vị thiếu hệ số đáng tin; một lô nguyên liệu không được cấp phát quá tồn; thay đổi lựa chọn phải tính lại thay vì trừ chồng; phần thiếu, đã có, tổng cần và đơn vị đóng gói phải tách biệt. Nếu nhu cầu 1.200 g mà có 1.000 g: báo thiếu 200 g hoặc đề nghị giảm lượng, không tự giả định có đủ.
- Không tự nhân vô điều kiện gia vị, thời gian nấu hoặc nhiệt độ; giới hạn tỷ lệ khi cần xác nhận. Nguyên liệu tương đương chỉ gộp khi quy tắc thay thế được duyệt; đồ uống chỉ là gợi ý, không tự thêm giỏ.
- Research ghi URL nguồn thực, biến thể, số suất, định lượng và phần chưa kiểm chứng; không chép nguyên văn dài hoặc dùng ảnh không có quyền. Dị ứng, bảo quản, thời gian/nhiệt độ an toàn thực phẩm và kcal phải có nguồn đáng tin hoặc ghi chưa rõ; không dựng số. `researched` ≠ `reviewed` ≠ `verified` ≠ `published`. Không phát hành recipe như đã được kiểm chứng chỉ vì JSON hợp schema.

## 6. Kiểm thử, review, nghiệm thu

Mỗi PR phải nêu: task/issue, owner, phạm vi file, nguồn/fixture, test đã chạy + kết quả thực, thiếu sót, tác động schema, rủi ro và kế hoạch rollback khi thích hợp. Với code: yêu cầu lockfile, cài đặt sạch, typecheck, lint, unit tests, build, CI phù hợp; với data: schema validation, đối chiếu nguồn, bản quyền và an toàn; với docs: kiểm tra links/path, sự nhất quán, không claim quá mức. Nếu không chạy được vì môi trường, ghi `blocked / not verified`, tuyệt đối không viết `PASS` từ suy đoán.

Trạng thái dùng thống nhất: `not_started`, `in_progress`, `blocked`, `review`, `done`. `done` chỉ khi PR đã merge vào `main` **và** đạt acceptance; PR đã mở là `review`, nghiên cứu nguồn chưa duyệt không tính là recipe verified. Cập nhật `docs/task-board.md` theo chứng cứ SHA/PR/CI, không đoán phần trăm hoặc trạng thái chat khác.

## 7. Xử lý conflict và báo cáo

- Conflict format/code cục bộ: Codex giải quyết có diff và test. Conflict dữ liệu từng nguyên liệu/công thức: AGY đối chiếu nguồn và báo reviewer. Conflict schema/ID/API: Maintainer ghi ADR, mô tả migration, test, tác động các nhánh; nếu thay đổi hành vi sản phẩm hoặc phá tương thích, chủ dự án quyết định.
- Trước khi sửa xung đột: kiểm tra chính xác nhánh, file, commit và hai phía; không chọn `ours/theirs` hàng loạt. Nếu PR khác sửa cùng file, phối hợp qua comment/issue; tránh tự cập nhật board từ mọi nhánh.
- Khi cần chủ dự án: báo **một thông điệp rõ ràng** gồm việc bị chặn, bằng chứng, ảnh hưởng, phương án đề xuất, quyền/quyết định cần cung cấp; tiếp tục các task độc lập có thể làm, không xin xác nhận những việc đã được ủy quyền.
- Kết thúc mỗi phiên phải xuất handoff ngắn: `Task | status | branch/PR/commit có thật | files changed | tests/evidence | blockers | next owner/action`. Ghi thông tin bền vững vào GitHub issue/PR/board để chat mới đọc được. Không báo đã ping agent hay chạy nền nếu chưa thật sự thực hiện.

## 8. Cách khởi động chat cũ và mới

Mỗi chat đọc tài liệu này và `docs/governance/CHAT_HANDOFF.md`; nhận task riêng và tuân thủ owner/file boundary. Nếu chat chưa truy cập GitHub, yêu cầu cấp quyền hoặc trả artifact/prompt để người dùng chuyển; không tự đoán trạng thái `main`. Project Instructions của ChatGPT là lớp hướng dẫn ngắn, còn quy chế bản đầy đủ này là nguồn chung khi đã merge. Nếu phát hiện quy tắc cũ trong prompt mâu thuẫn với bản mới được phê duyệt, nêu chỗ mâu thuẫn và áp dụng tài liệu mới hơn trong phạm vi được phép.
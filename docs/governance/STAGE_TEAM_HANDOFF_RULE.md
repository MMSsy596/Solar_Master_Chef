# Quy chế đội Maintainer theo giai đoạn và bàn giao

**Hiệu lực:** áp dụng theo `AGENTS.md` sau khi PR quy chế được review và merge vào `main`. **Người quyết định nhân sự, phạm vi và tiếp nhận:** Project Owner. Đây là quy tắc phân công, không cấp quyền GitHub/Project Settings hoặc kích hoạt chat tự động. Các mốc và trạng thái phải đọc lại từ GitHub; không coi ví dụ hay báo cáo cũ là HEAD hiện tại.

## 1. Một giai đoạn — một maintainer chịu trách nhiệm — một đội dev được giao riêng

- Project Owner chia công việc thành các giai đoạn có mã, mục tiêu, phạm vi, danh sách task, tiêu chí hoàn tất và điều kiện bàn giao. **Mỗi giai đoạn có một Maintainer chính được chỉ định rõ và một đội dev riêng được phân công cho giai đoạn đó**; không tự suy rằng đội cũ tiếp tục làm đội mới. Owner có thể chỉ định lại cùng một người chỉ bằng quyết định mới có ghi nhận, không tự động kế thừa vai trò.
- Maintainer giai đoạn là đầu mối chịu trách nhiệm tổng hợp về điều phối, kiến trúc trong scope, phân task, một owner/file, review, test/CI, xung đột, chất lượng và báo cáo kết quả. Dev chịu trách nhiệm các task/file đã nhận và chứng cứ đầu ra; Maintainer không được nhận thay quyền sở hữu của dev, QA hay Owner. Owner giữ quyền quyết định scope, chi phí, quyền truy cập, thay đổi phá tương thích và phát hành.
- Trước khi đội làm việc, ghi trong GitHub issue/board: `stageId | mục tiêu/phạm vi & ngoài phạm vi | Maintainer chính | danh sách dev/QA + task/file owner | dependency | acceptance/exit gate | main baseline SHA | ngày bắt đầu | người nhận dự kiến (nếu có)`. Một file và một quyết định tích hợp chung chỉ có **một owner ghi chính ở một thời điểm**. Công việc chồng file/shared App, router, schema, CI, ADR hoặc board phải được Maintainer phân owner trước; không để hai đội tự sửa cạnh tranh.
- Có thể chuẩn bị đội kế tiếp ở chế độ shadow/read-only audit; shadow chỉ đề xuất qua issue/PR comment trong khi chưa được Owner bàn giao chính thức. Không có hai Maintainer đồng thời ghi board/ADR hoặc ra quyết định tích hợp cho cùng giai đoạn. Agent/chat không tự chỉ định mình là Maintainer.

## 2. Trách nhiệm suốt giai đoạn và định nghĩa hoàn tất

- Maintainer kiểm tra `main`, issue/PR/branch/CI thực và duy trì bảng việc; không tin riêng vào handoff, lời chat hoặc PR xanh. Mỗi task vẫn chỉ được ghi `done` khi đã merge vào `main` **và** đạt acceptance đúng scope; kiểm CI sau merge nếu thuộc gate. Tài liệu đã merge không đồng nghĩa code chạy, thử browser hay chứng nhận recipe/an toàn/bản quyền.
- **Điều kiện đề nghị đóng giai đoạn:** tất cả task nằm trong exit gate đạt `done`, dependency đã được nghiệm thu, giao diện/schema liên quan có owner và các test bắt buộc được xác minh. Nếu còn blocker hoặc task chưa hoàn tất, giai đoạn **chưa được báo hoàn tất**; Owner có thể quyết định tách chúng thành backlog chuyển tiếp ghi rõ `blocked/in_progress`, owner kế tiếp và acceptance còn thiếu. Chuyển backlog không biến task đó thành `done` hoặc mặc nhiên mở khóa release.
- Không được lấy việc đổi Maintainer, thay đội, số PR merge hay CI xanh để nâng 30 recipe HOLD thành verified, xác nhận SKU/dị ứng/yield/quyền, hoặc cho phép phát hành. Các cổng QA, security, chi phí, quyền và release độc lập vẫn giữ nguyên.

## 3. Hồ sơ bàn giao bắt buộc

Trước khi rời vai trò, Maintainer cũ tạo **một hồ sơ bền vững trên GitHub issue/PR và cập nhật board bằng PR thuộc owner hợp lệ**, tối thiểu có:

1. Mã giai đoạn, mục tiêu, phạm vi đã nghiệm thu/chưa nghiệm thu, exit gate từng mục và quyết định Owner; không gộp việc còn mở vào hoàn thành.
2. `main` full SHA tại bàn giao; bảng `task | status | dev/owner | branch/PR/HEAD/merge SHA | files | tests/CI run/result | acceptance evidence | blocker | next action` trên đúng dữ liệu đã xác minh.
3. Danh mục module/API/schema/ADR đã chốt, dependency, cách build/test/reproduce và CI/bộ fixture, trạng thái browser QA; giải thích kỹ thuật các hạn chế và rollback/migration cần lưu ý.
4. Bảng owner **từng file/nhóm file** và các PR/branch đang mở, tình trạng review/conflict, quyền truy cập cần cấp; chỉ rõ công việc nào tiếp tục với owner cũ đến lúc được bàn giao và phần nào chuyển cho owner mới.
5. Danh sách rủi ro còn mở (an toàn thực phẩm, nhãn SKU, dị ứng, bản quyền, dữ liệu, bảo mật), blocker theo owner/điều kiện gỡ, những quyết định/chi phí/release còn cần Owner. Không đưa secret/token vào hồ sơ.
6. Giai đoạn kế tiếp: Maintainer và đội dev **được Owner chỉ định**, task/đầu ra/acceptance mới, link issue/board, người nhận xác nhận đã kiểm bản bàn giao và các tồn đọng.

## 4. Trình tự chuyển giao và trường hợp ngoại lệ

1. Maintainer cũ đề xuất handoff trên GitHub kèm exit evidence; người nhận đọc lại live `main`, diff/CI và các issue/PR liên quan, ghi nhận điểm đúng/sai và việc còn treo. Review độc lập chỉ là audit, không tự tạo quyền.
2. Project Owner **xác nhận rõ bằng GitHub issue/PR hoặc chỉ thị có thể lưu lại** tên Maintainer mới, đội dev mới, stage ID/phạm vi, thời điểm có hiệu lực và owner của từng file/shared integration. Người nhận ghi chấp nhận phạm vi, blocker và next action. Nếu chưa có bổ nhiệm + tiếp nhận, Maintainer cũ vẫn chịu trách nhiệm giai đoạn hiện tại; shadow không được merge/đổi board thay.
3. Chỉ sau xác nhận này, chuyển quyền điều phối/owner-map một lần qua board/issue được review. Đội cũ bàn giao task/file theo danh mục, dừng sửa sau mốc hiệu lực trừ khi Owner giao nhiệm vụ độc lập mới; đội mới không sửa PR/file còn do đội cũ sở hữu trước khi chuyển owner rõ ràng. Không force-push, không xóa nhánh/dữ liệu hoặc tự đổi schema để rút ngắn handoff.
4. Nếu Maintainer vắng mặt, phải thay gấp hoặc còn task bị chặn, Owner có thể chỉ định chuyển giao **ngoại lệ** trước khi đủ exit gate. Ghi rõ đây là `early transfer`, task chưa hoàn tất và rủi ro/owner được tiếp nhận, không báo giai đoạn đã đạt nghiệm thu. Mọi quyền kỹ thuật phải được cấp qua cơ chế thực; lời chat/commit không tự đổi Project Settings hay đánh thức đội mới.

**Trạng thái ban đầu:** đây là quy chế chung, không phải quyết định đã kết thúc giai đoạn hiện tại hoặc đã bổ nhiệm Maintainer-2 ở [Issue #48](https://github.com/MMSsy596/Solar_Master_Chef/issues/48). Người này giữ shadow/read-only cho đến khi Owner chỉ định chính thức; Issue #15 tạm ngưng theo yêu cầu Owner trong đợt hiện tại và không được khởi động lại chỉ vì quy chế bàn giao.

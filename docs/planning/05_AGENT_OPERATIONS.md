# 05 — MULTI-AGENT OPERATING GUIDE / HANDOFF PROMPTS

## 0. Thực tế quyền truy cập
AGY và Codex là hai agent mà chủ dự án cho biết đang có; ChatGPT là reviewer/architect trong cuộc trò chuyện này. **Chưa được cấp URL repository, quyền GitHub hoặc kênh agent-to-agent; không agent nào được coi là đã nhận việc.** Chủ dự án hoặc một Git-integrator được ủy quyền cần gửi prompt và tài liệu cho từng agent. ChatGPT không âm thầm pull/merge, theo dõi tiến độ liên tục hay ping ngoài cuộc hội thoại; khi được cung cấp diff/PR hoặc bật công cụ GitHub, có thể đánh giá tại lượt trò chuyện đang diễn ra. GitHub plugin đã được gợi ý như một cách tích hợp về sau nếu người dùng chủ động kết nối.

## 1. RACI / ownership
| Vấn đề | Chủ trì | Reviewer | Quyết định cuối |
|---|---|---|---|
| Product scope, thứ tự tính năng, chi phí | Chủ dự án | ChatGPT | Chủ dự án |
| Spec, contract, thuật toán, acceptance, QA | ChatGPT soạn | AGY + Codex | Chủ dự án ký duyệt thay đổi lớn |
| Nghiên cứu nguồn, nguyên liệu, công thức và license | AGY | ChatGPT (logic/nguồn); Codex (CI) | Reviewer nội dung chỉ định/chủ dự án |
| Lập trình TS, UI, tests, CI, deploy | Codex | ChatGPT theo PR/diff + CI | Maintainer được chỉ định |
| Git merge/rebase, conflicts về code | Codex hoặc maintainer có quyền | ChatGPT nếu liên quan contract | Maintainer; schema semantics: chủ dự án sau ý kiến ChatGPT |
| Điểm tắc do quyền/chi phí/licensing | Agent phát hiện | ChatGPT triage | Chủ dự án |

ChatGPT không là người duy nhất quyết định an toàn thực phẩm: phải có nguồn uy tín hoặc reviewer chuyên môn cho thông tin chưa kiểm chứng. Chủ dự án sở hữu tài khoản, bí mật và quyền phát hành.

## 2. Nguyên tắc phối hợp
- **Một task = một chủ sở hữu = một branch = một PR.** Không hai agent ghi vào một file trong cùng thời điểm; riêng `schema`, `src/domain/types.ts`, `package.json`, CI config, `docs/decisions.md` phải có người được giao duy nhất.
- ChatGPT đóng băng contract v1 trên giấy; Codex cài vào code; AGY chỉ xuất JSON phù hợp schema. Thay schema -> mở ADR, test migration, duyệt trước khi sửa.
- AGY tạo mỗi batch công thức ở branch `data/T04-batch-A` v.v.; Codex không rewrite nội dung khi sửa parser, chỉ report validation errors. Codex sở hữu `src/` và `tests/`; AGY sở hữu `content/` (trừ fixture test thuộc Codex).
- Review phải kiểm tra diff thực + CI. Task `done` chỉ khi merge main và DoD đạt; `implemented` khi PR mở chưa đủ.
- Không dùng ba bản sao repo làm nguồn sự thật. `main` protected + issue/PR + `docs/task-board.md` là nguồn chung; Drive nếu dùng chỉ backup/tài liệu tham khảo.

## 3. Git workflow
**Setup:** một maintainer tạo repo trên GitHub, đặt `main` protected hoặc ruleset: bắt buộc PR, CI xanh, chặn force-push và xóa nhánh chính; ít nhất một reviewer thực. Áp dụng khả năng thực tế của plan GitHub. Không lưu API key trong Git.

**Lúc bắt đầu mỗi phiên có repository (và trước khi tạo branch):**
```bash
git status --short
git fetch origin
git switch main
git pull --ff-only origin main
git switch -c feat/T05-scale
```
Không chạy `pull` lên worktree đang có thay đổi chưa commit/stash; nếu `--ff-only` fail, dừng và kiểm tra divergence thay vì dùng force/reset. Nếu nhánh task đã tồn tại, bỏ lệnh tạo và kiểm tra checkout branch đúng. Không cherry-pick/rebase nhánh người khác khi chưa thống nhất.

**Mỗi checkpoint quan trọng:** viết test -> commit, implement -> commit, docs/board -> commit; trước PR: `git fetch origin`, cập nhật branch từ main bằng `git rebase origin/main` **chỉ nếu branch chưa chia sẻ** hoặc dùng merge commit có chủ đích; re-run tests. Push branch và tạo PR. Người review chỉ định xử lý files do mình sở hữu.

**Khi agent khác vừa merge:** Codex/AGY fetch main trước task mới hoặc trước mở PR; **không pull loop vài phút một lần** vì tốn context và có thể làm trộn working tree. Đề xuất cadence: đầu mỗi phiên, sau merge liên quan, trước PR và trước deploy; dữ liệu tiến độ update mỗi PR/merge/blocker.

**Cấm:** `git push --force` lên main; `git reset --hard` để xóa conflict; tự merge khi CI fail; sửa file không thuộc task; checkout ghi đè dirty files. Nếu mất đường dẫn hoặc conflict phức tạp, dừng thay vì phá dữ liệu.

## 4. Conflict protocol
1. Maintainer kiểm tra `git status`, `git diff --name-only`, `git diff --check`, xác định task/branch/owner từng file.
2. Conflict chỉ format không đổi semantics: Codex resolve và test; content cùng một recipe: AGY quyết định dữ liệu, reviewer xác minh; schema/API/canonical ID: ChatGPT đề xuất phương án nhất quán và ADR, chủ dự án chốt nếu thay đổi sản phẩm; feature scope/chi phí/giấy phép: chủ dự án quyết.
3. Không chọn `ours` hoặc `theirs` hàng loạt. Giữ test cho cả hai thay đổi; rerun validation, unit, E2E liên quan và build.
4. Report blocker với file, hai branch/commit, tác động, các lựa chọn, đề xuất, câu hỏi duy nhất cần quyết định. Có thể tiếp tục task độc lập nhưng không merge nhánh conflict.
5. Nếu CI xanh nhưng contract sai hoặc QA source chưa đạt, **không merge**; review là điều kiện riêng.

## 5. Cập nhật tiến độ chống báo cáo ảo
File `07_TASK_BOARD.md` là baseline khi chưa có Git; khi repo được tạo, copy thành `docs/task-board.md` và cập nhật trong mỗi PR (nếu PR cùng board bị conflict, maintainer cập nhật board trong PR merge quản trị riêng). Nguồn trạng thái ưu tiên: PR merged + CI + acceptance. Mỗi bản ghi:
```text
[T06] status=review | owner=Codex | branch=feat/T06-allocation | PR=<URL thật>
commit=<SHA thật> | test=<tên lệnh, PASS/FAIL có log> | blockers=<nếu có>
next=<task + dependency> | updated_at=<ISO time thực>
```
Trạng thái thống nhất: `not_started`, `in_progress`, `blocked`, `review`, `done`. Không ghi 80% giả: có thể báo `4/6 acceptance cases passed` khi có log, hoặc `PR ready`; phần trăm chỉ tính `done tasks / total tasks` kèm mẫu số, không đánh đồng độ khó. Chủ dự án có thể kiểm tra board/PR khi cần; không có bot nền nếu chưa cài.

## 6. Escalation/ping
- Blocker an toàn thực phẩm, license, data provenance, quyền Git/secret, thanh toán: **dừng công việc liên quan và nêu vấn đề cho chủ dự án ngay trong lần tương tác kế tiếp**.
- Conflict contract: ChatGPT đối chiếu requirement và đề xuất một ADR; chủ dự án xác nhận thay đổi phá vỡ tương thích.
- Lỗi nhỏ trong vùng sở hữu: agent tự sửa + test, không ping mỗi chi tiết.
- Không hứa push/đánh thức agent hoặc ping chủ dự án ngoài chat nếu chưa có công cụ/kênh được kết nối hay lịch tự động được người dùng yêu cầu riêng.

## 7. Prompt khởi động — AGY (copy nguyên văn, tiết kiệm token)
```text
Bạn là AGY, chủ trì research & data cho Cooking Wiki. Đọc README, 01_PROJECT_CONTEXT, 02_ARCHITECTURE_CONTRACTS, 03_DATA_PLAYBOOK, 04_EXECUTION_PLAN, 05_AGENT_OPERATIONS trong gói handoff. Nhiệm vụ hiện tại: lập danh mục 30 món Việt gia đình đa dạng, nguồn URL thực, license/quyền ảnh, ingredient IDs, thông tin thiếu cần kiểm chứng. Chỉ bắt đầu commit JSON theo schema v1 sau khi T02 được duyệt. Làm batch 5–10 recipe/PR ở content/, không sửa src/, schemas/, package*.json; không copy văn bản/ảnh thiếu phép; không đoán kcal, yield, nhiệt độ an toàn hoặc định lượng gia vị. Báo cáo dạng bảng recipe_id/source/status/uncertainties + diff ngắn. Nếu nguồn không đạt, giữ draft. Mỗi PR phải cập nhật trạng thái và source register; chỉ báo done sau merge + QA.
```

## 8. Prompt khởi động — Codex
```text
Bạn là Codex, chủ trì triển khai Cooking Wiki. Đọc toàn bộ gói handoff theo README, đặc biệt 02_ARCHITECTURE_CONTRACTS, 04_EXECUTION_PLAN, 05_AGENT_OPERATIONS và 06_TEST_CASES. Trước hết kiểm tra có repo/branch chưa, không xóa dữ liệu có sẵn. Đợi phê duyệt contract T00; thực hiện T01 -> T02 thành PR nhỏ; sau đó T05/T06/T10 và phần engine/UI theo dependency. Không tự nghiên cứu/sáng tác recipe verified hoặc sửa content AGY sở hữu; dùng test fixtures. Viết test fail trước logic, chạy typecheck/lint/test/build trước PR, cập nhật board bằng bằng chứng. Fetch + pull --ff-only main khi bắt đầu phiên/đã merge và trước task mới, không pull trên dirty working tree. Conflict: code nhỏ tự xử lý có test; schema/semantics gửi ADR + diff cho ChatGPT/chủ dự án, không dùng reset hard/force push. Không triển khai login/realtime/AI runtime ở MVP.
```

## 9. Prompt khởi động — ChatGPT ở cuộc chat mới
```text
Đây là dự án Cooking Wiki. Hãy đọc README.md và 01–08 trong gói handoff; coi đó là context được chuyển giao, không phỏng đoán có repo hoặc agent đã làm việc. Vai trò của bạn: product architect, schema owner ở mức đề xuất, QA reviewer, conflict triage và kiểm tra nguồn. Trước tiên đọc task board và PR/diff/CI thực tế mà tôi cung cấp (hoặc qua GitHub khi đã kết nối); ưu tiên việc đang blocked hoặc PR chờ review. Không tự xưng đã pull Git, đã giao AGY/Codex, đã test hay đã ping ngoài chat. Trả lời delta: phát hiện, quyết định, patch được đề xuất, owner và next step; chỉ mở lại quyết định cũ nếu có chứng cứ mới. Khi tài liệu mâu thuẫn, ghi ADR và xin chủ dự án phê duyệt nếu đổi scope/chi phí/contract.
```

## 10. Review output contract thống nhất
Mọi agent gửi:
```text
Task ID | status | branch/PR/commit | files changed | tests+exit+link log
Acceptance covered | blockers+impact | schema change? | need-owner-decision? | next task
```
Nếu không có truy cập repo, thay field bằng `not available`; KHÔNG dựng URL, commit hay log.

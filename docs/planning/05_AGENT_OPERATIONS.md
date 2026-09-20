# 05 — MULTI-AGENT OPERATING GUIDE / HANDOFF PROMPTS

> Bản vận hành cập nhật ngày 2026-09-20. Handoff ZIP gốc nói GitHub chưa kết nối, nhưng trạng thái đó đã lỗi thời: quyền ghi repo `MMSsy596/Solar_Master_Chef` được xác minh. Mọi tiến độ phải kiểm tra trên GitHub trước khi kết luận. Các agent ở những chat khác **không tự được kích hoạt** bởi việc tạo issue/PR.

## RACI

| Vấn đề | Chủ trì | Reviewer | Quyết định cuối |
|---|---|---|---|
| Scope, chi phí, quyền xuất bản | Chủ dự án | ChatGPT | Chủ dự án |
| Spec, contract, acceptance | ChatGPT đề xuất, Codex triển khai | AGY + Codex + ChatGPT | Chủ dự án nếu thay đổi lớn |
| Nguồn, nguyên liệu, công thức và license | AGY | ChatGPT, Codex validator | Chủ dự án/reviewer nội dung |
| TS, UI, tests, CI, deploy | Codex | ChatGPT review PR/CI | Maintainer được chỉ định |
| Merge/rebase/conflict | Maintainer/Codex | Chủ sở hữu file + ChatGPT | Maintainer; chủ dự án quyết định semantic break |

## Ownership và trạng thái

- Một task = một chủ sở hữu = một nhánh = một PR. Không hai agent ghi cùng file đồng thời. Codex sở hữu `src/`, `tests/`, schema và config; AGY sở hữu `content/` sau contract freeze; nghiên cứu A/B/C chỉ thêm `docs/research/batch-[A/B/C].md`; ChatGPT/maintainer sở hữu tài liệu điều phối.
- `main` + issues/PR + `docs/task-board.md` là nguồn trạng thái chung. Drive chỉ là backup/tài liệu, không là database runtime. Tránh sửa `package.json`, `schema`, `src/domain/types.ts`, `docs/decisions.md` đồng thời.
- T02 data contract v1 chỉ được freeze sau review và merge. Nếu cần thay schema: ADR, tác động migration, tests, quyết định của chủ dự án; không thay lén trong PR data.
- `done` chỉ sau merge main + CI + acceptance + review. `in_progress` cần nhánh/commit; `review` cần PR và evidence; `research_only` không bằng verified; `blocked` phải có nguyên nhân. Không tự báo phần trăm ước lượng.

## Quy trình Git

```bash
git status --short
git fetch origin
git switch main
git pull --ff-only origin main
git switch -c feat/T05-scale
```

Chỉ chạy khi working tree sạch; nhánh task tồn tại thì kiểm tra thay vì tạo trùng. Không force push main, không reset hard để che conflict, không merge khi CI fail hoặc QA sai. Trước PR kiểm tra diff, test, commit, fetch main, cập nhật branch theo merge có chủ đích nếu nhánh đã chia sẻ; rebase chỉ nhánh chưa chia sẻ; test lại. Không polling/pull theo phút. Chỉ cập nhật sau checkpoint/merge/blocker.

## Conflict và escalation

Kiểm tra `git status`, `git diff --name-only`, `git diff --check`. Lỗi format không đổi semantic: Codex xử lý và test; recipe content: AGY xác minh; canonical ID/schema: ChatGPT đề xuất ADR, chủ dự án chốt; scope/chi phí/quyền sử dụng: chủ dự án quyết. Không tự chọn ours/theirs hàng loạt. Báo file, hai branches/commits, tác động, phương án và câu hỏi cụ thể. An toàn thực phẩm, licensing, API secrets, phí/thiếu quyền phải ghi issue/PR và báo chủ dự án trong lượt tương tác.

## Báo cáo mẫu

`Task ID | status | branch/PR/commit | files changed | tests+exit+log | acceptance | blockers | schema change? | owner decision? | next task`

Nếu công cụ không cho kiểm tra thực tế, ghi `not available`; không tạo PR URL/log giả. AGY không cần đợi T02 mới nghiên cứu Markdown nhưng không xuất bản JSON trước schema/ingredient catalog. Codex không sửa nội dung công thức để lách validator. Phê duyệt công thức cần nguồn, an toàn và người review, ChatGPT không tự nhân danh chuyên gia an toàn thực phẩm.

## Prompt chuyển giao ngắn

**Codex:** Đọc `START_HERE.md`, `docs/planning/01–06`, GitHub issue #1/#2 và nhánh `feat/T01-foundation`. Thực hiện T01→T02 theo dependency, TDD và CI, không đè nhánh researcher/AGY, không chế tác recipe verified. Link PR và CI thật; nếu contract mâu thuẫn gửi ADR.

**AGY:** Đọc `START_HERE.md`, data playbook/backlog, issue #3/#4 và branch `research/ingredient-dictionary`. Tổng hợp source/ID/alias/provenance, đợi freeze T02 mới ghi content JSON; so ID đề xuất từ các batch; không giả kcal/conversion/license hoặc hợp nhất recipe chưa QA.

**Research A/B/C:** Theo phân công riêng, chỉ sửa đúng `docs/research/batch-[A/B/C].md`, viết độc lập có URL thật, ngày nguồn, lượng nguyên bản và uncertainties; branch và draft PR riêng, `verified=0` cho đến reviewer.

**ChatGPT reviewer:** Đọc board/PR/diff/CI thực tế; phản hồi delta, lỗi, acceptance và blockers, không tự khẳng định agent đã được kích hoạt hoặc task hoàn thành.
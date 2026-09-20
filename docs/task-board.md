# Solar Master Chef — task board (evidence only)

**Updated:** 2026-09-20 19:27 Asia/Bangkok. **Source:** kiểm tra GitHub refs/issues/PR và handoff ZIP. Trạng thái dưới đây là snapshot tại thời điểm ghi; các nhánh song song có thể thay đổi. Không tuyên bố task done trước khi merge + CI/QA + nghiệm thu.

| ID | Owner vai trò | Status | Evidence / tiếp theo |
|---|---|---|---|
| T00 scope/decisions | Owner + ChatGPT | `review` | `docs/decisions.md` ở nhánh `docs/T00-handoff`, chưa merge/freeze |
| T01 scaffold + CI | Codex | `in_progress` | [Issue #1](https://github.com/MMSsy596/Solar_Master_Chef/issues/1); branch `feat/T01-foundation` có commit; chưa kết luận CI xanh |
| T02 contracts/schema v1 | Codex + ChatGPT reviewer | `not_started` | [Issue #2](https://github.com/MMSsy596/Solar_Master_Chef/issues/2); đợi T01 review |
| T03 ingredient catalog | AGY | `research_only` | [Issue #3](https://github.com/MMSsy596/Solar_Master_Chef/issues/3), branch `research/ingredient-dictionary`; chưa đủ điều kiện merge JSON trước T02 |
| T04 30 recipes | AGY + QA | `research_only` | [Issue #4](https://github.com/MMSsy596/Solar_Master_Chef/issues/4), [Batch A draft PR #7](https://github.com/MMSsy596/Solar_Master_Chef/pull/7): 10 hồ sơ, 4 blocked, 0 verified; B/C do nhánh/chat riêng |
| T05 scale | Codex | `not_started` | Chờ T02 |
| T06 allocation | Codex | `not_started` | Chờ T05 |
| T07 recommend | Codex | `not_started` | Chờ T03/sample T04/T05 |
| T08 shopping | Codex | `not_started` | Chờ T03/T06 |
| T09 cooking DAG | Codex | `not_started` | Chờ sample T04 |
| T10 persistence | Codex | `not_started` | Chờ T02 |
| T11 wiki/finder UI | Codex | `not_started` | Chờ sample T04/T07 |
| T12 menu UI | Codex | `not_started` | Chờ T05/T06/T10 |
| T13 shopping/cooking UI | Codex | `not_started` | Chờ T08/T09/T10 |
| T14 QA/release | Codex + QA + Owner | `not_started` | Chờ kiểm thử/nguồn/hosting |
| T15–T18 phase sau | Chưa giao | `deferred` | Auth/group/reviews/PWA, không thuộc MVP |

## Cách thay trạng thái

- `research_only`: chỉ Markdown/source review, không phải công thức verified hay task T03/T04 done.
- `in_progress`: branch/commit có thật, phải liên kết issue/PR khi có.
- `review`: PR có diff và log test/CI hoặc tài liệu cần review; không tự nhận đã duyệt.
- `done`: PR đã merge vào main, test/QA nghiệm thu, reviewer phê duyệt. Ghi commit SHA, PR, lệnh test và kết quả.
- `blocked`: ghi nguyên nhân và người cần quyết; không bịa số %.

Mục tiêu MVP T00–T14: tại snapshot `done=0/15`. Trạng thái T00 là baseline chờ review, không đồng nghĩa duyệt thay chủ dự án.
# Solar Master Chef — lệnh tiếp theo cho từng chat (đợt hiện tại)

**Bản chụp khi lập:** 2026-09-21, `main` `a36f5a14c99422310689f052be1145a7c6ebcf97`; trước khi làm, tất cả chat phải kiểm GitHub `main`/issue/PR HEAD/diff/CI mới, không tin trạng thái cố định dưới đây. Đọc [AGENTS](../../AGENTS.md), [quy tắc đội theo giai đoạn](STAGE_TEAM_HANDOFF_RULE.md), README, [decisions](../decisions.md), [planning](../planning/), [board](../task-board.md), rồi issue/PR mình sở hữu. README và board có đoạn lịch sử; HEAD thực là nguồn sự thật. Các task dưới đây là **việc tiếp nối các issue hiện hữu, không tạo task trùng**. Chủ dự án chuyển từng khối prompt sang đúng chat: commit/comment không tự kích hoạt chat. `Maintainer-2` chưa được bổ nhiệm, chỉ shadow; Owner phải ghi stage ID/đội dev/exit gate cụ thể trước khi chuyển giai đoạn chính thức. Không mặc định một đội mới đã nhận việc.

## Tình hình và thứ tự ưu tiên

Đã merge: ba batch nghiên cứu #7/#10/#9 chỉ Markdown; QA báo cáo #29; AGY nghiên cứu #5 và batch dữ liệu #30 gồm 7 ingredient tạm + 30 URL nguồn; T08 design #41 được chấp thuận **chỉ cho PR code synthetic riêng**; governance #55. Các PR còn mở theo lần kiểm: #33 (AGY data batch 2, chưa sync), #42 (T12 design), #52 (QA-browser checklist), #53 (T11 wiki design), #54 (T13 integration design). T07 #43 chờ quyết định #51; T09 #44 có API proposal chưa duyệt. 30/30 món QA HOLD, 0 verified/published, không có recipe JSON được nghiệm thu, giấy phép text/ảnh, SKU thật hoặc test bếp. CI tài liệu/JSON không thay thế các gate đó. Issue #15 tạm ngưng theo Owner, không đưa lại vào queue.

**Thứ tự:** Maintainer xử lý #51 + #44 và review #33/#42/#52/#53/#54; song song T08 được code synthetic; AGY sync #33; Research/QA tìm chứng cứ mới; T07/T09 chỉ code sau interface review; T12/T11 chỉ code sau thiết kế accepted; T13 chỉ code khi T08/T09/T12 code đã merge và hợp đồng được chốt; T14 chạy browser thật khi có runnable UI. Không ai tự sửa shared `src/App.tsx`, router, schema, CI, `docs/task-board.md`; nếu cần integrator, Maintainer/Owner chỉ định **một** owner trong issue riêng trước khi viết.

## M1 — Maintainer hiện tại (không gửi cho Maintainer-2)

```text
Bạn là Maintainer chính của giai đoạn đang làm. Đọc AGENTS/main, governance STAGE_TEAM_HANDOFF_RULE, README/decisions/planning/board và tài liệu NEXT_CHAT_TASKS; kiểm HEAD mới. Ưu tiên (1) ghi quyết định T07 Issue #51: public catalog chỉ có manifest QA/rights có thẩm quyền, chưa có thì empty; allergy chỉ metadata scoped SKU, không khẳng định lot/safety, no-lot không tự coi zero; không thay schema T02/T06. Chốt API T07 trên #43 và API T09 trên #44 (serial-only conservative là lựa chọn synthetic nhỏ nếu chấp thuận), ghi review/ADR khi cần. (2) Review #33 sau #30 merge: yêu cầu AGY sync an toàn, effective diff chỉ 3 ingredient JSON, validator+exact CI, rồi mới xét merge. (3) Review #42/#52/#53/#54 từng file, phân biệt docs-only acceptance với code/browser/real-content; chốt chính sách date/runtime snapshot và sidecar-vs-ADR. (4) Phân một owner cho shared App/router/build manifest nếu cần, ghi board bằng PR riêng dựa trên SHA thật. Ghi kết quả issue/PR, verify CI sau merge; không tự ghi QA verified, xuất bản hoặc kích hoạt Issue #15. Chỉ bàn giao Maintainer/đội khi Owner bổ nhiệm, người nhận tiếp nhận và exit gate được kiểm. Báo task|status|owner|branch/PR/SHA|files|CI/tests|blockers|next.
```

## D08 — Dev-Codex-T08 / shopping (#38, design #41 ĐÃ MERGE)

```text
Bạn tiếp tục Issue https://github.com/MMSsy596/Solar_Master_Chef/issues/38; PR thiết kế #41 đã merge `4c7b3d3505b737426e9b534f9f140a5ababf4119`, chỉ chấp nhận phạm vi synthetic. Đọc design trên main và T02/T06 thật, cập nhật HEAD. Tạo branch MỚI từ main sạch `feat/T08-shopping`, chỉ `src/domain/shopping.ts`, `tests/domain/shopping.test.ts`; không mở lại #41, không đổi schema/allocate/session/content/board. Viết RED→GREEN cho pure projection của MỘT AllocationResult gốc; v1 `purchaseQuantity` vẫn exact shortage hoặc null, riêng buy/pack/surplus dẫn xuất chỉ từ fixture same ID/form/SKU/pack được kiểm; unknown stock ưu tiên unresolved; missing/ambiguous pack hoặc fractional precision unresolved, never alias/purchaseGroup substitution; drinks chưa explicit add không xuất hiện; nguyên liệu không bị trừ 2 lần. Chạy npm ci/audit/typecheck/lint/test/build, PR code mới exact HEAD+CI để Maintainer review. Không claim pack/SKU thật, không mua hàng/deploy hoặc tự merge. Báo status và chứng cứ GitHub.
```

## D07 — Dev-T07 / gợi ý (#43, ADR request #51)

```text
Bạn tiếp tục https://github.com/MMSsy596/Solar_Master_Chef/issues/43 và #51, đọc AGENTS mới và code thật; KHÔNG coi API comment hay branch cũ là chấp thuận. Chờ Maintainer ghi quyết định nguồn thẩm quyền QA/public manifest, strict allergy SKU metadata-only và no-lot vs known-zero; phản hồi chỉnh API trên issue. Trước approval chỉ hoàn thiện plan trong phạm vi riêng, không viết code hoặc sửa schema/QA/T06. Sau sign-off tạo/sync nhánh riêng an toàn chỉ `src/domain/recommend.ts`, `tests/domain/recommend.test.ts`, `docs/superpowers/plans/T07-recommend-synthetic.md`; RED→GREEN synthetic, public EMPTY đến khi manifest approved thật, no untrusted caller QA ID, missing lot needs_confirmation/purchase null, 0 tách unknown, strict allergy fail closed, đồ uống optional, immutable snapshot, reorder-stable. Full npm checks/CI, PR riêng, no self-merge.
```

## D09 — Dev-T09 / lịch nấu DAG (#44)

```text
Bạn tiếp tục https://github.com/MMSsy596/Solar_Master_Chef/issues/44, đọc lại API proposal comment #5756669560 và actual CookingStep/T05/T06, main HEAD. Làm rõ với Maintainer module-local annotation (selectionId, stepId), missing passive/stage/dependency BLOCKED, explicit start timezone/offset, mặc định serial-only cho first synthetic slice; không tự chuyển proposal thành approval. Trước duyệt: trả lời issue, chỉnh plan được giao; sau duyệt tạo branch sạch chỉ `src/domain/schedule.ts`, `tests/domain/schedule.test.ts`, `docs/superpowers/plans/T09-schedule-synthetic.md`, RED→GREEN cho cycles, duplicate selections, missing duration, resource/safety hold, determinism, DST và immutability. Không sửa schema, không suy nhiệt độ/thời gian food real, không tuyên bố lịch tối ưu/toàn thực phẩm an toàn. Full CI và PR review trước merge.
```

## D12 — Dev-Codex-T12 / menu và pantry UI (#39, draft #42)

```text
Bạn tiếp tục https://github.com/MMSsy596/Solar_Master_Chef/issues/39 và design PR #42; đọc main/AGENTS, T05/T06/T10. Trước mắt phản hồi các review trên #42 và giữ docs-only; không mở code PR khi thiết kế chưa được Maintainer chấp nhận. Chốt date phải nhập lại sau reload/import vì T10 không lưu asOfDate/snapshotId; snapshot runtime không nhận là durable, confirmation chỉ acknowledgment, saved badge sau transaction complete, backup exports last saved revision, import replace có explicit consent, unknown khác zero, review=null BLOCKED, đồ uống không tự thêm. Sau approval tạo code PR riêng trong UI feature/components/tests mới được phân, fixtures synthetic chỉ test/dev, 360px/keyboard, Q01–Q34 liên quan; không sửa `App.tsx`/router/shared module/AGY/board nếu chưa có owner map. Bàn giao runnable route/build rõ cho QA #45; full npm/CI, no self-merge/public release.
```

## D11 — Dev-T11 / Wiki shell (#46, draft #53)

```text
Bạn tiếp tục Issue #46 và PR thiết kế #53, không tạo lại design. Đọc main sau #30 và QA #12, đối chiếu R1–R5: authoritative QA+rights+exact revision, verified-only production build gate, empty catalog, manifest owner, App/router shared-file owner. Chỉ chỉnh plan riêng nếu review yêu cầu; chờ Maintainer accept API/design rồi mở PR code khác chỉ `src/features/wiki/`, `tests/features/wiki/`; không tự sửa `App.tsx`, router, scripts build hoặc source data. Viết test synthetic empty/list/search/detail/a11y/360px/escaping/fixture isolation. Không đưa 30 HOLD ra public, không dùng ảnh/prose chưa có quyền, kcal/JSON-LD bịa; chưa có manifest thì public empty. Full CI và review, không tự merge/deploy.
```

## D13 — Dev-T13 / checklist integration (#47, draft #54)

```text
Bạn tiếp tục Issue #47 và design PR #54. Cập nhật thiết kế vì T08 #41 nay đã accepted synthetic; T09 API/T12 #42 và code T08/T09/T12 vẫn chưa merge. Ghi rõ single original-snapshot allocation, derived buy không thay v1 purchaseQuantity, user-confirmed drinks, check/undo idempotent và nhập kho chỉ sau xác nhận thực. Giải quyết đề xuất sidecar vs T10 persistence ADR với Maintainer/Owner, không tự tạo dữ liệu durable trong SessionDraft v1. Chỉ sửa `docs/superpowers/plans/T13-checklist-integration.md` trên #54 theo review. Chưa triển khai feature; sau dependencies/owner map approved mới PR code riêng giới hạn `src/features/checklist/`, `tests/features/checklist/`, không đụng App/router của T11/T12. Báo blocker/timeline thực trên issue, no self-merge.
```

## AGY — danh mục nguyên liệu (#3, PR #33)

```text
Bạn tiếp tục Issue #3 và PR #33; #5/#30 đã merge, đừng mở lại. Đọc main AGENTS và `content/sources.json` trên main, batch A/B/C, QA #12; fetch/sync nhánh #33 từ main sạch bằng cách an toàn, không force push hay ghi đè file người khác. Đảm bảo effective diff của PR chỉ còn ba `content/ingredients/{egg-duck-raw,mustard-greens-fresh,choy-sum-fresh}.json`, sources.json trùng #30 không còn là thay đổi; 10 ingredient coexist, không alias collision, validator và exact-head CI chạy lại sau sync. Giữ SKU, edibleYield, allergen clearance, rights unknown; phân biệt trứng vịt/gà, cải bẹ xanh/cải ngọt, không suy piece→g. Gửi diff/test/HEAD để Maintainer review. Nếu thiếu quyền sync, báo blocker và đề xuất branch follow-up riêng không trùng. T03 chưa done và không tạo recipe JSON real khi QA HOLD.
```

## QA-Food — nguồn/safety/rights (#12, #29 ĐÃ MERGE)

```text
Bạn tiếp tục Issue #12: QA PR #29 đã merge là báo cáo HOLD, không reopen để merge lại. Đọc hồ sơ A/B/C trên main và 10 input catalog sau AGY #30/#33 khi thực sự merge, tập trung 7 URL INDEX_ONLY #05/#08/#09/#15/#16/#18/#21 và 6 blocked #03/#04/#08/#20/#25/#27, thêm #07 bảo quản. Chỉ bổ sung bằng chứng độc lập có URL/biến thể/định lượng/safety/rights/nguồn truy cập thật; đừng nâng DIRECT từ search snippet, đừng suy alcohol/dầu nóng tiệt khuẩn hay SKU/allergen/yield/quyền sử dụng. Nếu có bằng chứng mới, PR follow-up chỉ file QA bạn sở hữu; nếu không, issue comment ghi HOLD, blocker, owner và điều kiện gỡ. 30/30 HOLD, 0 verified, Issue #12 còn mở cho tới cổng thực.
```

## Research A / B / C — ba chat độc lập (#4, batch đã merge)

```text
Research A: đọc main AGENTS, Issue #12, audit RECIPE_30, hồ sơ docs/research/batch-A.md đã merge. Chỉ tìm chứng cứ mới cho #03 suất/rượu và hành, #04 thời gian nhiệt tâm gà, #08 số củ/cân/suất; bổ sung #05/#08/#09 direct original nếu mở được. Có chứng cứ thực mới thì nhánh follow-up chỉ sửa batch-A.md và PR riêng; không có thì báo BLOCKED + yêu cầu nguồn/đo thực, không nhận needs_review là verified.
Research B: đọc tương tự batch-B.md; ưu tiên #20 tôm bạc danh tính/form/số suất/cân đầu vỏ và #13 bất nhất gừng/hạt nêm; direct original #15/#16/#18 nếu được. Không mượn yield tôm loài khác, không sửa file người khác. Evidence mới -> PR chỉ batch-B; không -> issue comment blocker.
Research C: đọc tương tự batch-C.md; ưu tiên #25 SKU mắm tôm/quy trình/safety alcohol, #27 suất/batch đo, #21 source direct, #23 whole-chicken không double-buy, #29/#30 đồ uống optional. Không tuyên bố rượu/dầu nóng khử khuẩn, không đoán kcal/quyền. Evidence mới -> PR chỉ batch-C; không -> blocker. Mỗi chat báo source/URL, changed SHA, CI nếu PR và QA tiếp nhận; không chạm content/schema/board.
```

## QA-Browser / T14 (#45, draft checklist #52)

```text
Bạn tiếp tục Issue #45 và PR #52; checklist-only đang 0 PASS/0 FAIL vì chưa có UI runnable. Phản hồi review checklist #52 trong file duy nhất `docs/qa/T14-browser-acceptance.md`, không ghi PASS dựa trên mock IndexedDB hoặc CI. Chờ Codex T12 giao runnable build/route/fixture và môi trường browser thật; khi đó PR kết quả riêng ghi exact build SHA, Chrome/Firefox/version/viewport 360px/keyboard, IDB transaction/reload/import/revision/quota/storage blocked và bước tái hiện lỗi. Không sửa source hay tài liệu QA-food, không tự xác nhận release; các case chưa chạy để NOT_RUN/BLOCKED.
```

## Maintainer-2 (shadow) và Project Owner

```text
Maintainer-2: tiếp tục Issue #48 nhưng SHADOW/READ-ONLY. Dùng main HEAD mới và quy tắc đội stage để lập audit mới về PR #33/#42/#52/#53/#54, T07 #51/T09 #44 và owner shared App/router; ghi sai lệch với SHA/CI cụ thể ở #48. Chuẩn bị mẫu handoff/exit gate, không sửa board/ADR hoặc merge, không tự nhận chức. Handoff chỉ khi Owner chỉ định, bên nhận xác nhận.
Project Owner: đây là danh sách prompt giao việc cho các chat hiện tại, không tự mở giai đoạn khác. Ghi rõ stageId, exit gate, Maintainer đang chịu trách nhiệm và roster dev/QA hiện tại trên Issue #48 hoặc issue stage riêng; khi chuẩn bị chuyển chặng, chỉ định Maintainer + đội dev MỚI, mốc hiệu lực và owner shared files, để bên nhận xác nhận. Không xem chuyển backlog là DONE, không công bố món HOLD. Issue #15 đang tạm ngưng theo quyết định của bạn; chỉ xem xét lại khi bạn chủ động mở yêu cầu riêng.
```

**Mẫu trả về bắt buộc cho mọi chat:** `task | status | owner | stage (nếu đã được Owner ghi) | branch/PR/full SHA thật | files | tests/CI/source evidence | blockers | next action`. Trước merge phải review đúng HEAD/diff và CI; sau merge kiểm main CI, chỉ ghi done cho acceptance thật. Không có quyền/tool thì chỉ rõ blocker; không hứa chạy nền hoặc nói đã ping chat khác.
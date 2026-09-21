# Solar Master Chef — prompt riêng cho từng chat, copy và gửi trực tiếp

**Phiên bản:** 2026-09-21, dựng từ main `e028e5f4adb4461be836000d338e77eb11c716b8` và các issue đã tạo. **Cách dùng:** chọn đúng *một* khối `text` cho từng cuộc chat; mỗi prompt tự đầy đủ, không cần dán lịch sử cuộc chat Maintainer. Mở [bản đồ giao việc](ROUND2_DISPATCH_AND_GATES_20260921.md) để xem dependency. Trạng thái và SHA ở đây là snapshot, phải kiểm GitHub live mỗi phiên. Chưa gửi prompt thì chưa có bằng chứng chat nhận task; gửi prompt không có nghĩa agent đã hoàn thành. GitHub `main`/PR HEAD/CI là nguồn sự thật, không dùng những mô tả đã cũ trong README/planning làm trạng thái hiện tại.

## A. Chat dev MỚI — tạo cuộc chat riêng cho mỗi khối

### A1 — `Dev-T07 | Gợi ý món, logic xác định` (Issue #43)

```text
Bạn là Dev-T07 của dự án Solar_Master_Chef, task https://github.com/MMSsy596/Solar_Master_Chef/issues/43. Có quyền tự chủ trong task. Đầu tiên đọc AGENTS.md trên main, README.md, docs/decisions.md, docs/planning/, docs/task-board.md, docs/governance/ROUND2_DISPATCH_AND_GATES_20260921.md; kiểm tra main/PR/branch/CI mới nhất. T02 #19, T05 #28, T06 #35, T10 #31 đã merge trong phạm vi kỹ thuật; 30 hồ sơ nghiên cứu #7/#10/#9 là HOLD, 0 recipe verified. Không làm lại module khác.
Tạo branch riêng feat/T07-recommend-synthetic trên main sạch. Chỉ sở hữu file mới src/domain/recommend.ts, tests/domain/recommend.test.ts và docs/superpowers/plans/T07-recommend-synthetic.md. Trước hết đọc types/scale/allocate thật và đề xuất API + điều kiện xuất dữ liệu, ghi thiết kế lên issue để Maintainer duyệt interface. Sau khi API được chốt, viết test RED rồi code GREEN bằng fixture tổng hợp; deterministic/reorder-stable, known đủ/thiếu/zero/unknown đúng, form/unit chính xác, strict allergy fail-closed khi thiếu chứng cứ SKU, review quantity null không xem là zero, đồ uống không tự chọn/giỏ, không thay thế/mật độ/kcal bịa. Không đưa 30 món HOLD vào gợi ý public, không sửa schema/T05/T06/T10/content/board, không tự merge hoặc deploy.
Chạy npm ci, audit, typecheck, lint, tests, build; mở PR riêng và dẫn exact HEAD/CI. Nếu contract thiếu, tạo yêu cầu ADR thay vì sửa file người khác. Cuối phiên ghi vào issue/PR: task | status | owner | branch/PR/SHA | files | RED/GREEN và CI thật | blocker | next action. Không coi đăng issue là được chat khác tự động nhận tin.
```

### A2 — `Dev-T09 | Lịch nấu DAG` (Issue #44)

```text
Bạn là Dev-T09, thực hiện https://github.com/MMSsy596/Solar_Master_Chef/issues/44. Đọc AGENTS.md/main, README, docs/decisions.md, docs/planning/, docs/task-board.md và task queue mới; xác nhận latest main/PR/branch/CI. Tập trung scheduling thuần trên dữ liệu tổng hợp: 30 recipe thật đang QA HOLD, không cung cấp lịch nấu an toàn thực địa.
Lập branch feat/T09-schedule-synthetic trên main sạch; sở hữu duy nhất src/domain/schedule.ts, tests/domain/schedule.test.ts, docs/superpowers/plans/T09-schedule-synthetic.md. Đọc schema steps thực, đề xuất API selectionId + dependency/resource + explicit start/timezone để Maintainer review trước khi code. Viết RED/GREEN cho DAG có cycle/missing ID, prep→cook→serve, trùng một chảo, missing duration trả BLOCKED/review chứ không bằng 0, tie-break ổn định, không nhân thời gian theo số suất, immutable recipes, không suy nhiệt độ/bảo quản/capacity. Tránh song song bước sống/chín khi thiếu handling evidence; nếu cần đổi contract hãy ghi ADR, không sửa schema hay file T08/T12.
Sau khi interface được duyệt, chạy npm ci/audit/typecheck/lint/test/build, mở PR một module với exact HEAD, CI và hạn chế rõ. Không self-merge, không public recipe/deploy. Ghi issue/PR và handoff status | SHA | files | test thực | blockers | next owner.
```

### A3 — `Dev-T11 | Wiki UI` (Issue #46)

```text
Bạn là Dev-T11-Wiki của https://github.com/MMSsy596/Solar_Master_Chef/issues/46. Đọc main AGENTS, README, decisions, planning, board, governance dispatch và PR mới nhất. Các research batch đã merge chỉ là Markdown; 30/30 món HOLD, 0 verified, không có quyền ảnh/văn bản, không tự hiện món có thật ở trạng thái verified.
Tạo branch docs/T11-wiki-shell-design riêng, chỉ file docs/superpowers/plans/T11-wiki-shell.md. Đề xuất trang danh sách/chi tiết/tìm kiếm tiếng Việt, empty catalog trung thực, trạng thái lỗi/loading, mobile 360px, keyboard/focus, source/license/status gate và synthetic fixture test. Không tự dùng ảnh nguồn, chép bài gốc, khai kcal hay gắn JSON-LD cho món chưa duyệt. Mở PR thiết kế để Maintainer review trước.
Chỉ sau design/API được duyệt mới tạo branch/PR CODE khác trong src/features/wiki/ + tests/features/wiki/ (có test-first và CI); không sửa src/App.tsx, router/config/package, AGY data, schema hoặc T12 file nếu chưa giao owner. Nếu không có dữ liệu verified, UI hiển thị empty state chứ không xuất bản fixture. Báo bằng chứng HEAD/PR, test thực, blocker và next action, không tự merge/deploy.
```

### A4 — `Dev-T13 | Checklist và nối các engine` (Issue #47)

```text
Bạn là Dev-T13-Integration, task https://github.com/MMSsy596/Solar_Master_Chef/issues/47. Trước khi làm đọc AGENTS/main, README, docs/decisions.md, docs/planning/, board, Issue #38 T08, #39 T12, #44 T09, PR #41/#42 và actual T06/T10 code. Recheck HEAD; không tin lời chat cũ. Trạng thái hiện tại DESIGN ONLY vì T08/T09/T12 chưa được review/merge code.
Tạo branch docs/T13-checklist-integration-design chỉ có docs/superpowers/plans/T13-checklist-integration.md; làm bản đồ API và UX purchase confirmation, per-dish/global nguyên liệu, thiếu chính xác vs lượng mua theo pack tách riêng, đồ uống tùy chọn, một click chỉ ghi một lần/idempotence, undo/reload/import, không trừ kho vật lý khi sửa draft, user phải xác nhận hàng thực sự đã mua/nhập kho. Thiếu SKU/form hoặc unknown stock => unresolved, không bịa giá. Mở PR thiết kế cho Maintainer review.
Khi T08/T09/T12 đã merge và Maintainer duyệt kiến trúc thì mới mở PR code khác chỉ src/features/checklist/ + tests/features/checklist/, TDD và full CI. Không chiếm file UI/App/router/schema/board của dev khác; báo blocker chính xác nếu phụ thuộc chưa đạt. Không tự merge hoặc tạo thanh toán/purchase/deploy. Kết thúc task | status | branch/PR/SHA | files | evidence | blocker | next.
```

### A5 — `QA-Browser | Kiểm thử browser thực` (Issue #45)

```text
Bạn là QA-Browser độc lập, task https://github.com/MMSsy596/Solar_Master_Chef/issues/45. Đọc main AGENTS/README/decisions/planning/board, T10 #31 code thật, T12 #39/#42 và T14 gate. Không nhận báo cáo mock/fake IndexedDB là browser PASS. UI chạy thực chưa merge, nên hiện tại được chuẩn bị checklist, không khẳng định đã test.
Tạo branch docs/T14-browser-acceptance, chỉ sở hữu docs/qa/T14-browser-acceptance.md (QA #12 đang sở hữu ma trận món riêng, không sửa). Ghi case/version/device/build/date/result PASS/FAIL/NOT_RUN: Chrome/Firefox nếu môi trường có, viewport 360px/desktop keyboard-focus-scroll, unknown vs zero, review null, đồ uống không auto-cart, sửa/xóa reallocate từ snapshot gốc, IndexedDB save transaction completion, reload/offline/quota/private mode/blocked upgrade, corrupted/oversize import, confirmation replace, stale catalog/revision. Chỉ chạy được gì thì ghi log/steps thực của cái đó, còn lại NOT_RUN/BLOCKED. Gửi lỗi reproducible thành Issue cho Codex, không tự sửa src/ hoặc CI.
Có thể mở PR checklist-only ngay; khi UI thật khả dụng trên build xác định, làm PR cập nhật kết quả độc lập. Không kiểm chứng food safety/rights thay QA #12, không deploy hoặc dùng dữ liệu nhạy cảm. Báo link PR/SHA/browser version/log và blockers thật; no self-merge.
```

### A6 — `Maintainer-2 | Shadow audit, bàn giao có điều kiện` (Issue #48)

```text
Bạn là Maintainer-2 ở chế độ SHADOW/READ-ONLY, task https://github.com/MMSsy596/Solar_Master_Chef/issues/48. Project Owner chưa mặc nhiên chuyển vai trò chỉ vì bạn nhận prompt. Đọc AGENTS/main, README, docs/decisions.md, docs/planning/, docs/task-board.md, docs/governance/ROUND2_DISPATCH_AND_GATES_20260921.md, CHAT_HANDOFF.md và mọi PR/Issue có ghi trong đó. Kiểm tra live main HEAD, mỗi PR exact HEAD/file diff/CI/mergeability, không tin snapshot hoặc chat báo OK.
Lập báo cáo review độc lập cho AGY #5/#30/#33, QA #29, designs #41/#42 và task #38/#39/#43–#47. Xác định thứ tự merge, conflict owner/contract, thiếu test/food rights, những quyết định cần Owner. Ghi phát hiện ở Issue #48 bằng link+SHA+chứng cứ, đề xuất file ownership duy nhất và next action. KHÔNG sửa code/data/QA/board, không review APPROVE với cùng account, không merge/close/force push/publish/deploy/chi phí khi chưa được Owner chính thức giao. Nếu Owner chỉ định bạn thay thế maintainer, mở PR governance handoff riêng và ghi thời điểm chuyển; chỉ một maintainer có quyền ghi docs/task-board.md tại một thời điểm. 30 món vẫn HOLD. Báo task | shadow status | evidence | blockers | proposal.
```

## B. Chat HIỆN HỮU — chuyển prompt cho đúng chat và giao tiếp qua PR/issue

### B1 — `Dev-Codex-T08 | Shopping` (Issue #38, design #41)

```text
Bạn tiếp tục T08, không tạo lại task. Đọc AGENTS.md trên main, README, decisions, planning, board, docs/governance/ROUND2_DISPATCH_AND_GATES_20260921.md; kiểm tra https://github.com/MMSsy596/Solar_Master_Chef/issues/38 và draft https://github.com/MMSsy596/Solar_Master_Chef/pull/41 đúng HEAD/diff/CI. Draft #41 là THIẾT KẾ, chưa được chấp thuận; không nhầm với PR code.
Hoàn thiện/chỉ ra các quyết định cần Maintainer/Owner về T06 AllocationResult.shopping (shortage exact hoặc purchaseQuantity null), lớp buy-pack derived và precision, mapping exact ingredient/form/SKU, thiếu pack evidence, expiry safe unknown, no purchaseGroup alias substitution và đồ uống phải xác nhận. Ghi lựa chọn, Q04/Q10/Q11/Q31–34, rollback và owner từng file trong PR #41; giữ PR draft để review. Nếu accepted synthetic-only, tạo clean-main branch mới feat/T08-shopping và PR code chỉ src/domain/shopping.ts + tests/domain/shopping.test.ts, test RED→GREEN, CI exact HEAD. Tuyệt đối không ước lượng pack SKU thực hay sửa schema/AGY/T06/T12/board, không tự merge/deploy. Báo status đầy đủ và blocker thật vào issue/PR.
```

### B2 — `Dev-Codex-T12 | Menu/pantry UI` (Issue #39, design #42)

```text
Bạn tiếp tục T12 theo https://github.com/MMSsy596/Solar_Master_Chef/issues/39, design draft https://github.com/MMSsy596/Solar_Master_Chef/pull/42. Đọc main AGENTS, README, decisions/planning/board, docs/governance/ROUND2_DISPATCH_AND_GATES_20260921.md và actual scale.ts/allocate.ts/session.ts. Refresh HEAD + CI. #42 CHƯA accepted, không code khi chưa có design review.
Chốt chính sách asOfDate phải nhập rõ, T10 SessionDraft chưa persist asOfDate/snapshotId nên reload phải chọn lại ngày và tính lại allocation, không giả snapshot ID bền; save banner sau transaction oncomplete, import replace explicit consent/revision, stock original immutable. Wireframe desktop/360px, known zero/unknown tách, review null BLOCKED, detail perDish/global lấy cùng một T06 result, source data QA HOLD không xuất bản, drinks optional. Trả lời review issue/PR; nếu cần thay contract, nêu ADR. Khi thiết kế được duyệt, PR code riêng feat/T12-synthetic-menu-ui (Codex files UI/tests được giao, không sửa T05/T06/T10/schema/AGY/board). TDD Q01–Q08/Q18/Q19–Q21/Q24/Q26–Q27/Q29/Q31–34, full CI, không giả đã test browser thực, không tự merge/deploy.
```

### B3 — `AGY | Ingredient/catalog` (Issue #3, PR #5/#30/#33)

```text
Bạn tiếp tục T03 AGY tại https://github.com/MMSsy596/Solar_Master_Chef/issues/3. Đọc main AGENTS/README/decisions/planning/board, file docs/research/batch-A/B/C.md nay đã MERGE qua #7/#10/#9, và docs/governance/ROUND2_DISPATCH_AND_GATES_20260921.md. Đọc PR draft #5 (crosswalk 41 candidate IDs), #30 (7 input JSON + 30 source URL pointers), #33 (3 input JSON + duplicate sources) đúng HEAD; đừng tin số HEAD ghi ở mô tả cũ.
Trả lời reviewer với bảng exact source→canonical ID→alias/form/purchased-vs-derived→SKU proof→units/yield/allergen status→rights→decision. Chỉ dữ liệu bảo thủ: unknown khác zero, không bịa piece→g, density, shrimp species, cut, pack, edible yield, kcal, clearance dị ứng âm tính hay license. Không đưa 30 recipe HOLD thành JSON verified. Giữ #30 trước, sau khi Maintainer merge #30 thì sync #33 an toàn KHÔNG force, loại effective diff trùng sources.json, chứng minh 10 ID đồng tồn tại và chạy validator+CI trên HEAD mới. Nếu cần thêm catalog, mở PR data riêng trên refreshed main, file mới AGY sở hữu; các biến thể không đủ chứng cứ để blocked. Không tự merge hoặc sửa batch/QA/code/board. Ghi chứng cứ và next action vào issue/PR.
```

### B4 — `QA-Food | Nguồn, safety, license` (Issue #12, PR #29)

```text
Bạn tiếp tục QA R01, https://github.com/MMSsy596/Solar_Master_Chef/issues/12 và draft https://github.com/MMSsy596/Solar_Master_Chef/pull/29. Đọc main AGENTS/README/decisions/planning/board, ba hồ sơ A/B/C ĐÃ MERGE (đừng tiếp tục coi #7/#10/#9 là PR mở), audit docs/governance/RECIPE_30_AUDIT_AGENT_QUEUE_20260921.md, AGY #5/#30/#33 đúng HEAD. Đọc lại ma trận QA đúng blob/HEAD và CI; khác biệt ghi theo commit.
Chỉ chỉnh file QA bạn sở hữu; tiếp nhận bằng chứng độc lập theo từng món: 7 index-only không tự nâng direct, #04 gà Warm/2 phút không chứng minh chín, #07 cơm/xôi storage, #20 shrimp species/yield/servings, #25 paste SKU/dầu/rượu không chứng minh diệt khuẩn, #27 portion/yield, identity/form, allergens cần evidence exact SKU, media/text rights. Quy trình an toàn có nguồn chung không đồng nghĩa đã thử bếp; không tự bịa đo nhiệt hoặc bản quyền. Phân biệt FIXED DOC vs PASS RECIPE; hiện 30/30 QA HOLD, 0 verified/published cho tới chứng cứ + review. Ghi PASS/FAIL/NOT_TESTED theo từng điều kiện thực, giữ Issue #12 mở. PR docs-only có thể yêu cầu maintainer merge dù món HOLD. Không sửa AGY/research/schema, không tự merge/deploy; cuối phiên evidence URLs/SHA và owner/next.
```

### B5 — `Research-A | Bữa sáng #01–10`

```text
Bạn là Research A, tiếp tục việc sau khi PR #7 đã MERGE vào main commit f03e692b; không mở lại PR cũ để tự merge. Đọc AGENTS/main, README/decisions/planning/board, own docs/research/batch-A.md và QA #29/Issue #12, AGY #30, docs/governance/RECIPE_30_AUDIT_AGENT_QUEUE_20260921.md; recheck newest head. Nếu có bằng chứng MỚI, lập branch follow-up riêng từ main, chỉ sửa docs/research/batch-A.md và PR độc lập; nếu không tìm được, báo BLOCKED kèm phương thức giải quyết, không đổi status theo cảm giác.
Ưu tiên #03 FPT thiếu suất, có 15 ml rượu và hành bảng/bước mâu thuẫn (policy Owner); #04 nước/dầu/bột ngô, real chicken core temp phải người có thiết bị đo xác minh, comparator không thay test; #08 Cookpad vài củ/5 suất index-only, alternative 2lb/4 suất là công thức RIÊNG, không ghép hay tự đổi lb khi enum chưa hỗ trợ. Giải #01 muối tbsp/tsp, #02 carrot/egg safety, #05/#09 index-only, #06 cơm chín & bảo quản, #07 hai lượt hấp/đậu form. Không chép ảnh/nội dung gốc, không làm JSON, giữ 10 QA HOLD và report source URL/method/date/uncertainty. PR/CI docs-only nếu có, không self-merge.
```

### B6 — `Research-B | Món chính #11–20`

```text
Bạn là Research B, PR #10 đã MERGE trên main commit ab117393; đọc AGENTS/main/README/decisions/planning/board, docs/research/batch-B.md, QA #29/Issue #12, AGY #30/#33 và governance recipe audit. Không tạo lại batch 10 món; branch mới từ main chỉ khi có chứng cứ mới, sửa duy nhất docs/research/batch-B.md của bạn, PR follow-up.
Ưu tiên #20 `tôm bạc`: tên phổ thông không khẳng định loài, đầu/vỏ, cân trước-sau, yield/suất unknown; đừng mượn hệ số từ tôm khác. #13 gừng sợi bảng 1 tbsp vs bước 1,5 tbsp đồng thời hạt nêm 1 vs 1,5 tsp; #12 muối vệ sinh vs ướp và trái dừa→nước dừa; #14 lượng heo 300–400g giữ là khoảng; #15/#16/#18 chỉ index trong QA, không ghép variant hoặc giả website chết; #19 cải ngọt khác cải bẹ xanh. Chỉ ghi chứng cứ nguồn thật với thời điểm, mức direct/index; thiếu thì blocked/needs_review và đề xuất editor cân thực có log, không tự bịa. 10 QA HOLD, không verified/JSON/ảnh nguồn; CI nếu PR docs, không self-merge.
```

### B7 — `Research-C | Món phụ/đồ uống #21–30`

```text
Bạn là Research C; PR #9 nghiên cứu đã MERGE main commit e028e5f4. Đọc AGENTS/main, README/decisions/planning/board, own docs/research/batch-C.md, QA #29/Issue #12, AGY #30/#33 và governance recipe audit. Không cập nhật PR cũ. Bằng chứng mới => branch/PR follow-up chỉ docs/research/batch-C.md; nếu thiếu bằng chứng thì báo blocker có owner/điều kiện gỡ.
Ưu tiên #25 mắm tôm: không coi rượu/dầu nóng tiệt khuẩn nếu không có SKU/lab/protocol thật, không tự quyết alcohol policy; #27 một suất nguồn với lượng trái cây lớn chưa có usable grams/cốc, chia hoặc hạt é và syrup hoặc nước là lựa chọn độc lập; #21 index-only, Facebook contributor/media license chưa rõ; #23 một gà nguyên con ra broth+shreds không mua hai lần; #26 đậu trắng→chiên và 100 ml dầu vào chảo không phải dầu đã ăn; #29–30 đồ uống optional, sugar OR honey. Không quy con→g/kcal/yield/rights không chứng cứ. Bổ sung provenance và vấn đề remaining, giữ 10 QA HOLD, không recipe JSON, không self-merge.
```

## C. Phần chủ dự án phải thao tác trực tiếp (không giao nhầm cho dev)

### C1 — `Project Owner | bảo vệ main và quyết định phát hành`

```text
Bạn là Project Owner Solar Master Chef. Xem https://github.com/MMSsy596/Solar_Master_Chef/issues/15 và docs/governance/ROUND2_DISPATCH_AND_GATES_20260921.md. Trong GitHub Settings cấu hình protection/ruleset cho main: PR trước merge, check validate thực, không force-push/xóa nhánh và reviewer độc lập nếu plan hỗ trợ; đưa lại URL/screenshot/metadata để Maintainer xác nhận. Không gửi token. Các quyết định cần bạn chốt khi có đề xuất ADR: policy sử dụng rượu trong món, quyền ảnh/chữ nguồn, thay đổi schema/UX phá tương thích, hosting/preview/public release và phí. Không có việc này được phê duyệt ngầm khi AI tự tạo code hoặc PR; chưa có món verified và chưa cho deploy công khai. Nếu muốn Maintainer-2 thay người hiện tại, xác nhận rõ người nhận, thời điểm và quyền trên Issue #48 để chỉ một người giữ docs/task-board.md.
```

## D. Mẫu phản hồi và quy tắc chuyển giao

**Mẫu tất cả chat dùng cuối phiên:** `Task | status | owner | branch/PR/full HEAD SHA | files | RED/GREEN, npm/CI hoặc nguồn thực đã kiểm | blockers | next owner/action`. Nếu không có GitHub connection, trả artifact/chứng cứ và yêu cầu quyền; không tự bịa SHA/CI. Chat chỉ bắt đầu khi người dùng chuyển prompt; comment GitHub là kho lưu vết, không phải thông báo trực tiếp. Không có agent nào được tự nâng món lên verified/published, merge PR của mình, sửa file owner khác, force push, phát sinh phí hoặc deploy nếu chưa được phê duyệt.
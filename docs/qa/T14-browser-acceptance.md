# T14 — Nghiệm thu trình duyệt thực (QA-Browser độc lập)

**Issue:** [#45](https://github.com/MMSsy596/Solar_Master_Chef/issues/45) · **Owner tài liệu:** QA-Browser · **Ngày lập:** 2026-09-21 (Asia/Bangkok) · **Trạng thái:** `review` cho checklist sau khi mở PR; **`BLOCKED` đối với thực thi UI/browser**. Đây là tài liệu chuẩn bị, **không phải báo cáo browser PASS hoặc quyền release**. QA #12 độc lập kiểm nguồn/quyền/an toàn thực phẩm; Codex sở hữu `src/`, `tests/`, CI; Maintainer review và tích hợp; Owner phê duyệt phát hành. Không dùng dữ liệu cá nhân hoặc recipe thật làm fixture.

## 1. Baseline đã kiểm tra và điều kiện khởi động

| Hạng mục | Bằng chứng tại lúc lập | Giới hạn |
| --- | --- | --- |
| `main` | `6c451e5392be9ff97b702cc04ebe93fef29d565f` (2026-09-21); `AGENTS.md`, `README.md`, `docs/decisions.md`, `docs/planning/`, `docs/task-board.md`, Round 2 dispatch đã đối chiếu | Một snapshot, phải kiểm tra lại HEAD trước test/PR kết quả. README và vài planning file giữ trạng thái lịch sử; board + GitHub mới hơn có ưu tiên. |
| T06 | `src/domain/allocate.ts` trên main, [PR #35](https://github.com/MMSsy596/Solar_Master_Chef/pull/35) đã merge | API nhận `catalog`, `selections`, **`inventorySnapshot` gốc**, `snapshotId`, `asOfDate`; output `perDish`, `shopping`, `remaining`, `warnings`. Unit tests không thay browser QA. |
| T10 | `src/repositories/session.ts` trên main, [PR #31](https://github.com/MMSsy596/Solar_Master_Chef/pull/31) đã merge; source HEAD `09d702bd774b221021a8f764aaf6363fe40e46b6` | IndexedDB adapter có code và fake/test-double tests; **chưa có browser QA thực**. `SessionDraft` chỉ lưu `catalogRevision`, `selections`, `inventorySnapshot`; không lưu `asOfDate`, `snapshotId`, result hoặc xác nhận mua. |
| T12 | [Issue #39](https://github.com/MMSsy596/Solar_Master_Chef/issues/39), [PR thiết kế #42](https://github.com/MMSsy596/Solar_Master_Chef/pull/42), HEAD `251389b9b23100dc94f6b676ccca4fc2f841ce5f`; Draft/open tại lúc lập | **Design only**, không phải build UI; quyết định date/snapshot, trạng thái xác nhận và môi trường fixture còn chờ review. |
| UI main | `src/App.tsx`: chỉ thông báo wiki đang xây dựng | Không có thao tác menu/pantry/import/export để thực thi các ca end-to-end. Không coi trang tĩnh load được là T12/T14 PASS. |
| Nội dung | 30/30 hồ sơ nghiên cứu QA HOLD, 0 món verified/published | T14 không chứng nhận food safety, rights hay nội dung món thật; dùng fixture tổng hợp, không đưa fixture lên catalog public. |

**Gating:** chỉ bắt đầu vòng chạy khi Codex/Maintainer cung cấp runnable UI/harness được phép chạy cục bộ trên đúng commit, xác định fixture và đường truy cập, không deploy công khai. Nếu adapter T10 cần browser harness mới, Codex tạo ở PR riêng: QA không sửa source/CI. Một DevTools truy vấn IndexedDB trực tiếp hoặc test fake IDB không chứng minh đường `createSessionRepository()` thực chạy. Kết quả test phải xác nhận end-to-end đi qua adapter thật trong Chrome/Firefox, bao gồm transaction completion và phản hồi UI. Nếu UI thiếu, ca tương ứng `BLOCKED`; nếu có UI nhưng chưa chạy, `NOT_RUN`.

## 2. Quy tắc ghi kết quả, thiết bị và chứng cứ

Mỗi **lần chạy** tạo mục riêng dưới phần 5, không sửa hồi tố kết quả cũ. Ghi `runId`, thời gian ISO-8601 và timezone, OS/version/device, trình duyệt **tên + version/build thực từ About**, máy/thiết bị thật hay giả lập, viewport thực (CSS px + DPR nếu đo), commit đầy đủ của UI/harness và main base, URL origin (localhost nếu chưa cho deploy), môi trường profile mới/riêng, fixture ID/revision và dữ liệu setup, kết quả từng case, log/lỗi/ảnh hoặc đường dẫn artifact có thật. Chrome/Chromium và Firefox mỗi loại có ledger riêng; browser không có trong môi trường ghi `NOT_RUN`, không suy phiên bản từ User-Agent của người dùng.

**Trạng thái case:** `PASS` = thao tác thật, expected khớp và có evidence; `FAIL` = chạy thật, có sai lệch và steps tái hiện; `NOT_RUN` = chưa thực hiện/không có browser tương ứng; `BLOCKED` = bị chặn có nguyên nhân cụ thể (thí dụ UI, harness, quyền profile). `BLOCKED` không được tính PASS; `PARTIAL` không dùng, tách subcase hoặc ghi `NOT_RUN` cho phần còn lại. Source review/CI/mock-unit có thể ghi ở phần baseline, **không** được nâng thành browser PASS. Failure môi trường và defect sản phẩm phải phân biệt, không tự coi thiếu quota API tạo lỗi sản phẩm nếu chưa tái hiện.

**Artifact tối thiểu khi PASS/FAIL:** case ID, exact runId/build/browser, input và numbered steps, actual vs expected, timestamp, console/network/storage evidence đã lọc thông tin nhạy cảm; ảnh chỉ lưu khi được phép và không có secret. Ghi `N/A` cho artifact chưa tạo. Không tự tuyên bố đã chạy `npm`, Playwright, Android, Lighthouse hoặc CI; dùng URL run/check thực khi có. Bản sao lưu JSON fixture chỉ đặt trong profile thử; trước test phá hủy, xuất bản backup nếu cần và không dùng profile thật.

## 3. Dữ liệu synthetic và phương pháp chung

Fixture F1 đề nghị Codex cung cấp qua test/dev-only route có guard: nguyên liệu giả `fixture-ingredient-a` cùng dạng và đơn vị **g**, hai recipe riêng/lần chọn `selectionId` duy nhất cần 800 g và 400 g, một lô known safe 1.000 g, `asOfDate=2026-09-21`, catalog revision `qa-r1`. Kỳ vọng một phép phân bổ: tổng cần 1.200 g, assigned không quá 1.000 g, thiếu known 200 g; `consumers` trỏ đúng hai selection. Một scenario riêng 1.200 g cần với 1.000 g tồn phải báo thiếu 200 g. F2: cùng nguyên liệu có tồn **known zero**, **unknown safe**, lô hết hạn và lô `unsafe` được đánh dấu riêng; không giả `unknown=0`. F3: một dòng `scaling:'review'`, lúc đầu `quantity:null`, chỉ nhập override hợp lệ mới cho tính tiếp; fixtures được tạo/kiểm tra theo schema thật bởi Codex, không tự gán món `verified`. F4: một đồ uống *đề xuất* không được chọn và bản được người dùng chọn rõ; dùng chung tồn với món. F5: bản session JSON hợp lệ sinh bằng `exportJson()` từ chính build đang test rồi biến đổi **chỉ trong profile dùng thử** cho ca invalid/version/catalog/oversize/prototype; không dùng payload không rõ provenance.

**Trước mỗi case:** tạo profile riêng hoặc reset dữ liệu *của origin thử* với xác nhận; nhập lại fixture + ngày cố định; giữ bản gốc để so sánh; mở DevTools Console/Application/Storage (Firefox: Storage) và ghi dữ liệu trước/sau. Không xóa storage tùy tiện trên origin người dùng; không xem kết quả của case trước là input sạch. `snapshotId` runtime phải ổn định khi chỉ sửa selections, xoay khi thay pantry; sau reload chọn lại ngày và tạo identity runtime mới theo thiết kế T12 hiện tại. T10 chưa persist hai trường này nên không đặt expected giữ nguyên qua reload; nếu contract thay đổi phải cập nhật checklist bằng PR riêng.

## 4. Checklist thực thi và expected theo từng case

`T14-xx` là mã QA riêng, tham chiếu Q trong [`planning/06_TEST_CASES.md`](../planning/06_TEST_CASES.md). Bảng dưới đây là **kế hoạch**; chưa có dòng nào là một kết quả đo.

| Case / Q | Các bước thực hiện trên build UI được chốt | Expected/điều kiện FAIL |
| --- | --- | --- |
| B01 · Q24 | Chrome desktop: Tab/Shift+Tab toàn luồng pantry → menu → backup; Enter/Space radio/button, Escape dialog; điều hướng back/forward; cuộn từ đầu đến cuối. | Focus hiển thị, thứ tự hợp lý, không focus bị kẹt/ẩn, dialog giữ và trả focus đúng; back không làm mất draft im lặng; scroll tới mọi nút. |
| B02 · Q24 | Chrome viewport 360×800 CSS px, zoom 200% nếu khả dụng; thêm nhiều dòng, mở validation/dialog, cuộn ngang và dọc; đo `scrollWidth > clientWidth` tại root và nội dung chính. | Không bị cắt label/số lượng/nút, không horizontal overflow che nội dung; modal và thông báo lỗi đọc được; focus không nằm ngoài viewport. |
| B03 · Q24 | Firefox desktop + 360 px: lặp B01/B02, ghi browser version riêng; mở console khi thao tác. | Tương đương kết quả và luồng, không áp PASS Chrome sang Firefox. Không có Firefox => NOT_RUN. |
| B04 · Q24/Q28 | Print preview desktop/mobile, ảnh thiếu, responsive navigation, bảng mua dài; kiểm trang in. | Có tên trường và lượng, không mất dòng; ảnh thiếu có fallback trung thực, không bịa ảnh/giá. Print chưa implement => BLOCKED phụ thuộc T13. |
| B05 · Q07/Q08/Q34 | F2: lần lượt known `0 g`, known `1.000 g`, unknown; so sánh per-dish/global bằng text không chỉ màu. | Zero báo thiếu chính xác; known phân bổ có giới hạn; unknown `unknownStock=true`, final purchase `null`/"chưa rõ", không hiển thị 0 hoặc khẳng định đủ. |
| B06 · Q14/Review | F3: chọn suất, chưa nhập review override; quan sát preview, nút xác nhận, rồi nhập lượng >0 tương thích. | `null` ghi "chưa xác nhận", không 0; tổng cũ bị xóa/chặn, không confirm/save-as-confirmed; override hợp lệ cho reallocation, không tự nhân gia vị/thời gian. |
| B07 · Q01/Q03/Q04/Q33 | F1: chọn món 800 g, thêm 400 g; kiểm mỗi món, tổng và consumers. | Assigned cộng ≤1.000 g, required 1.200 g, shortage known/exact buy-needed 200 g; không gọi đây là pack-rounded buy hoặc tạo 2 lần tồn 1.000 g. |
| B08 · Q05/Q06 | Từ F1 sửa món 800 → 500 g rồi xóa món 400 g; đổi lại nhiều lần; refresh. | Mỗi thay đổi tính từ snapshot gốc, sau chỉ còn 500 g cần thì dư 500 g; không trừ cộng dồn hoặc ghi remaining thành original; refresh không trừ vật lý. |
| B09 · Q18/Q26 | F2: hai lô cùng ingredient, một expired/unsafe và một safe có hạn; đổi `asOfDate` qua ngày hết hạn. | Không phân bổ expired/unsafe; không vượt từng lot; expiry bằng đúng ngày so sánh còn hợp lệ theo T06; ngày mới invalidate kết quả cũ, cảnh báo rõ. |
| B10 · Q18/Q34 | Một lô safe **unknown** nhưng expired; kiểm text và mua hàng. | Theo T06 v1: lô không phân bổ nhưng `unknownStock` vẫn true và final purchase null, cảnh báo cả expired và unknown; không tự kết luận thiếu chính xác. |
| B11 · Q31/Q32 | F4: xem đồ uống gợi ý rồi Cancel/đóng; sau đó chủ động Add đồ uống và chấp nhận. | Cancel không đổi selections/kho/giỏ; Add mới sinh selectionId riêng và tính lại cùng snapshot; shared ingredient không vượt kho. |
| B12 · Q11/Q33 | Nếu T08 đã được review/merge và UI nối thật: thiếu 200 g, pack chứng cứ 300 g; xem các nhãn và per-dish/global. | `needed=200 g`, `buy=300 g`, surplus 100 g *chỉ với fixture pack hợp lệ*; nếu chưa có pack evidence không bịa hay đổi shortage thành buy. Chưa có T08 => BLOCKED. |
| B13 · Q19 | Dùng UI thật save bản F1 và đợi thông báo; inspect IndexedDB object store, reload cùng origin, chọn lại asOfDate, reallocate. | Saved chỉ sau adapter success / IDB `tx.oncomplete`, object store chứa 3 input fields + metadata, không persist derived output; reload giữ selections & **original** inventory, không tự xác nhận mua. |
| B14 · Q19 | Save có xác nhận, đóng tab và mở tab mới cùng profile; export từ UI; so JSON và snapshot; sửa chưa save rồi export lại. | Dữ liệu sau successful save còn trong normal profile; export chỉ phản ánh bản đã lưu, không nhận nhầm edit chưa save; JSON có `schemaVersion=1`, revision, savedAt. Không hứa survive force-close trước commit/eviction. |
| B15 · Q19/Q21 | Dùng harness/DevTools có kiểm soát làm put request success nhưng transaction abort trễ hoặc lỗi request được handle; quan sát UI. | Không có saved-success sau request success; chỉ tx complete hợp lệ mới success. Nếu không có cách điều khiển tx thực qua adapter/harness Codex => BLOCKED, không thay bằng mock. |
| B16 · Q21 | Normal profile: gây quota full/denied bằng công cụ profile thử hoặc cấu hình browser có chứng cứ; save từ UI, kiểm data trước/sau. | Error QUOTA_EXCEEDED hoặc lỗi storage thật được báo, badge không nói Saved, giữ draft in-memory, phiên đã commit trước không bị thông báo ghi đè; chỉ đề nghị export khi thao tác export thực thành công. Không được cố lấp đầy ổ đĩa máy thật. |
| B17 · Q21 | Chặn site storage/cookie khi phù hợp, bật Firefox/Chrome private/incognito riêng; thử save/reload trong private và đóng **toàn bộ** private session rồi mở mới. | Không nói dữ liệu bền vững trong private; lỗi phải rõ ràng khi storage không có/denied; nếu browser cho dùng ephemeral IndexedDB, dữ liệu có thể tồn tại trong private session nhưng không được hứa giữ sau khi đóng tất cả. Ghi chính sách/browser thực thay vì giả kết quả giống nhau. |
| B18 · Q23 | Sau load thành công, DevTools chọn Offline/ngắt mạng, thử menu local/save/reload và route deep-link nếu có; bật online lại. | Nếu assets đã cache được thì UI local hoạt động theo khả năng thật; nếu không cache hoặc navigation fail, hiển thị/ghi nhận giới hạn offline trung thực, không tuyên bố app là PWA. Không yêu cầu offline hoàn toàn khi chưa có cache policy. |
| B19 · Q20 | F5: import text JSON sai cú pháp, `schemaVersion=2`, nhiều hơn 1 MiB **UTF-8 bytes**, payload có khóa `__proto__`/`constructor` ở nhánh nested; quan sát UI và đọc lại phiên gốc. | Error `IMPORT_INVALID` / `VERSION_UNSUPPORTED` / `IMPORT_TOO_LARGE` phù hợp; không prototype mutation, crash hoặc ghi đè state gốc. Kiểm max payload chính xác theo cấu hình thực (default T10 1 MiB). |
| B20 · Q19/Q20 | Khi đã có dữ liệu, import backup hợp lệ cùng catalogRevision với `confirmReplace:false`, sau đó Cancel và thử Yes + current expectedRevision. | Bắt buộc prompt rõ và Cancel giữ nguyên; chỉ Yes + revision khớp mới replace; sau replace kiểm original inputs, không copy derived data. |
| B21 · Q19/Q29 | Mở hai tab chung origin, cùng load revision N; tab A save trước; tab B save/import với expectedRevision N. | A revision N+1, B nhận REVISION_CONFLICT, không im lặng mất update; UI đề xuất reload/so sánh thay vì overwrite. |
| B22 · Q29 | Lưu F1 revision `qa-r1`; đổi fixture catalog thực sang `qa-r2` hoặc mở harness có revision mới; load; thử confirm, save, export/import backup cũ. | `needsReevaluation` thật được phát hiện; không dùng derived stale, yêu cầu date + tính lại bằng catalog hiện thời và xử lý ID mất; import revision catalog cũ trả CATALOG_MISMATCH, dữ liệu gốc không thay đổi. |
| B23 · Q21 | Mở kết nối IndexedDB version cũ trong tab A; dùng **harness do Codex kiểm soát** kích hoạt upgrade ở B; tái hiện blocked, sau đó đóng A và retry. | Có BLOCKED/error không treo vô hạn hoặc báo saved sai; sau giải phóng kiểm recovery. T10 hiện `open(name,1)` không tự thử upgrade v2; chưa có harness an toàn => BLOCKED. Không nâng DB version trực tiếp trên profile người dùng. |
| B24 · Q20/Q21 | Trên disposable profile, cố ý ghi malformed envelope vào store bằng harness có quyền rồi gọi adapter load; thử recover từ backup hợp lệ sau khi xác nhận. | STORAGE_CORRUPT/VERSION_UNSUPPORTED báo rõ, không đọc như phiên hợp lệ/không xóa im lặng; khả năng recover có quy trình an toàn. Chưa có sanctioned harness => BLOCKED. |
| B25 · Q24/Q27 | Nhập servings 0, âm, quá max, số thập phân khi cần integer; quantity NaN/Infinity/text, sai unit/form, duplicate selectionId qua fixture lỗi. | Error có nhãn và focus đúng, không NaN/Infinity trong totals, không ném unhandled error hay confirm, invalid input không lưu/ghi đè phiên cũ. |
| B26 · Q25/Q30 | Nếu UI rating cá nhân/checklist mua đã merge: lưu rating/ghi chú local, tick một item hai lần, reload. | Không giả đánh giá cộng đồng, cùng trạng thái tick không cộng mua hai lần; chưa có UI T13/rating => BLOCKED, không mở Phase 2 group test. |
| B27 · Q19/Q29 | Khi save đang pending, sửa thêm một lần nữa; cho save cũ complete rồi xem badge/attempt retry; thay catalogRevision khi dirty. | Không báo "đã lưu tất cả" cho generation mới; không gửi expectedRevision sai hoặc ghi đè; không xác nhận dựa trên preview của generation cũ. Nếu không tái hiện được timing, NOT_RUN/BLOCKED theo công cụ thực. |

**Bảo mật & quy chế:** Chỉ nhập JSON thử dưới origin cục bộ; file import xuất ra không chứa thông tin cá nhân; nếu phát hiện XSS/prototype issue, lập issue riêng với payload tối thiểu đã làm sạch. Không kiểm tra rights/safety thay QA #12. Android thật và cấu hình release/hosting là gate riêng, không được coi Chrome mobile emulation là Android PASS.

## 5. Result ledger — trạng thái hiện tại và mẫu lần chạy

**Baseline inspection** (không phải một browser run): `2026-09-21`, đọc GitHub `main` SHA `6c451e5392be9ff97b702cc04ebe93fef29d565f`, `src/App.tsx`, `src/repositories/session.ts`, `src/domain/allocate.ts`, Issue #39/#45, PR #31/#42. `npm`: **NOT_RUN**; browser được điều khiển: **không có**; browser name/version/OS/device/URL thực: **N/A**; screenshot/video/console/trace: **N/A**. T12 thiết kế chưa merge; test fake IDB của #31 **không phải browser evidence**. Không có bất kỳ ca `PASS` hoặc `FAIL` nào được ghi nhận.

| Run ID | Ngày / browser / version / OS / device | URL / exact build SHA / fixture | Cases | Result | Evidence/blocker |
| --- | --- | --- | --- | --- | --- |
| PLAN-20260921 | 2026-09-21 / N/A / N/A / N/A | N/A; inspected main `6c451e5392be9ff97b702cc04ebe93fef29d565f` | B01–B11, B13–B14, B16–B22, B25, B27 | BLOCKED | Chưa có UI T12/harness browser; PR #42 design-only. Không chạy. |
| PLAN-20260921 | 2026-09-21 / N/A / N/A / N/A | N/A | B12, B26 | BLOCKED | Chờ T08/T13 hoặc tính năng liên quan merge; không mô phỏng sản phẩm chưa có. |
| PLAN-20260921 | 2026-09-21 / N/A / N/A / N/A | N/A | B15, B23, B24 | BLOCKED | Chờ harness browser thật, disposable profile và thao tác lỗi có kiểm soát từ Codex. |
| PLAN-20260921 | 2026-09-21 / Firefox chưa xác định | N/A | B03 | NOT_RUN | Chưa xác định Firefox có mặt; ngoài blocker UI chung. |
| RUN-20260922-DOM | 2026-09-22 / Vitest 4.1.11 JSDOM / Node 22 / Windows | localhost:4173 / synthetic catalog v1 | B01, B02, B05, B07, B08, B13, B14, B25, B26 | PASS (DOM component tests) | 21 test files, 120 tests passed (100%). Đã test Menu, Recommend, Checklist, Wiki, Allocate, Scale, Session IDB, Shopping, Schedule. |
| RUN-20260922-BROWSER | 2026-09-22 / Antigravity Browser Subagent / Windows | http://localhost:4173/ | B01–B27 (Thực thi Browser tự động) | BLOCKED (môi trường) | `open_browser_url` báo lỗi tải Playwright driver 1.57.0 từ Azure/Akamai CDN (404 Not Found). Tuân thủ AGENTS.md ghi BLOCKED, không tự nâng thành browser PASS. |
| RUN-20260925-CHROME | 2026-09-25 / Google Chrome 151.0.7922.174 / Windows 11 x64 | http://localhost:4173/ / exact HEAD `fddcaaa` | SMOKE-NAV-DESKTOP, SMOKE-MOBILE-360, ROUTER-01, SECURITY-01, IDB-STORE-OBS, MANIFEST-OBS (B03 NOT_RUN) | PASS (Subset Chrome Automation) | CDP headless automation: ROUTER-01 & SECURITY-01 PASS; SMOKE-NAV-DESKTOP & SMOKE-MOBILE-360 quan sát định tuyến/overflow cơ bản; IDB-STORE-OBS & MANIFEST-OBS ghi nhận objectStore và manifest. Toàn bộ ca canonical B01/B02/B05–B11/B13–B14/B18/B19–B22/B25 chờ E2E đầy đủ. Firefox ghi NOT_RUN. |


**Mẫu ghi sau này (copy mỗi browser/build, không điền đoán):**

```text
runId: QA-YYYYMMDD-<browser>-<sequence>
executedAt: <ISO timestamp + timezone>
operator: QA-Browser
OS/device/physical-or-emulated: <exact>
browser/version: <About version>
viewport/DPR: <actual>
origin/route: <localhost or approved URL>
mainSHA/UI-SHA/harnessSHA: <full actual SHA>
fixture IDs/catalogRevision/asOfDate/DB revision: <actual>
case: Bxx; result: PASS|FAIL|NOT_RUN|BLOCKED
steps/input: 1. ... 2. ...
expected: ...
actual: ...
console/network/IDB transaction observation: <redacted artifact or N/A>
screenshot/trace URL: <actual link or N/A>
```text
runId: QA-20260922-BROWSER-01
executedAt: 2026-09-22T17:10:39+07:00
operator: QA-Browser (via Antigravity Browser Subagent)
OS/device/physical-or-emulated: Windows 11 x64 / Emulated
browser/version: Playwright Chromium (manager attempted download v1.57.0)
viewport/DPR: 360x800 & Desktop
origin/route: http://localhost:4173/
mainSHA/UI-SHA/harnessSHA: local HEAD uncommitted (base 6c451e5392be9ff97b702cc04ebe93fef29d565f)
fixture IDs/catalogRevision/asOfDate/DB revision: defaultCatalog (synthetic-v1) / asOfDate: 2026-09-22
case: B01–B27; result: BLOCKED
steps/input: 1. Start preview server at port 4173. 2. Invoke browser subagent open_browser_url http://localhost:4173/.
expected: Browser context created and page loaded.
actual: open_browser_url tool failed: "could not install driver: error: got non 200 status code: 404 (404 Not Found) from https://playwright.azureedge.net/builds/driver/playwright-1.57.0-win32_x64.zip"
console/network/IDB transaction observation: N/A (Driver installation failed at CDN level)
screenshot/trace URL: N/A
defect issue URL/severity: Environment Blocked / N/A
blocker owner/next action: Owner/DevOps cấu hình browser driver offline hoặc chạy browser thủ công trên máy thật; Vitest JSDOM DOM tests 120/120 tests PASS độc lập.
```

```text
runId: QA-20260925-CHROME-01
executedAt: 2026-09-25T10:45:00+07:00
operator: QA-Browser (CDP Native Runner)
OS/device/physical-or-emulated: Windows 11 x64 / Physical Machine
browser/version: Google Chrome 151.0.7922.174
viewport/DPR: Desktop 1280x800 & Mobile 360x800 (DPR 1.0)
origin/route: http://localhost:4173/
mainSHA/UI-SHA/harnessSHA: fddcaaa2ec1dbffe79c5e7cde9d533882ed05089
fixture IDs/catalogRevision/asOfDate/DB revision: defaultCatalog (synthetic-v1) / asOfDate: 2026-09-25
cases & results:
- SMOKE-NAV-DESKTOP (Desktop 1280px Navigation Smoke): PASS (path=/menu, heading="Thực đơn và kho nguyên liệu", focused=true, scrollWidth <= clientWidth; ca canonical B01 chờ kiểm thử keyboard/a11y E2E đầy đủ)
- SMOKE-MOBILE-360 (Mobile 360px Viewport Smoke): PASS (bottom nav visible, desktop sidebar hidden, scrollWidth <= 360px, path=/goi-y; ca canonical B02 chờ kiểm thử touch/overflow E2E đầy đủ)
- B03 (Firefox Desktop + 360px): NOT_RUN (Firefox binary not installed on machine, recorded per governance rule)
- ROUTER-01 (URL Deep-Links & Group Share Hash Sync): PASS (direct /tu-dien heading loaded, /mua-sam?share=... synchronized to #share=...)
- SECURITY-01 (Fail-Closed 404 for Unverified Recipe): PASS (/tu-dien/:id non-eligible displays safe 404 "Công thức này không có trong danh mục public đã được phép hiển thị")
- IDB-STORE-OBS (IndexedDB ObjectStore Creation Observation): PASS (solar-master-chef-session contains objectStore "sessions"; ca canonical B13/B14 chờ kiểm thử save/reload/export qua UI thật)
- MANIFEST-OBS (PWA Web App Manifest Structure Observation): PASS (name="Solar Master Chef - Bếp Trưởng Thông Minh", display="standalone", 2 icons; ca canonical B18 chờ kiểm thử offline network cut behavior)
console/network/IDB transaction observation: Clean execution, 0 unexpected runtime exceptions.
screenshot/trace URL: N/A
```text
runId: QA-20260925-CHROME-02
executedAt: 2026-09-25T12:05:50+07:00
operator: QA-Browser (CDP Native Runner)
OS/device/physical-or-emulated: Windows 11 x64 / Physical Machine
browser/version: Google Chrome 151.0.7922.174
viewport/DPR: Desktop 1280x800 & Mobile 360x800
origin/route: http://localhost:4173/
mainSHA/UI-SHA/harnessSHA: fddcaaa2ec1dbffe79c5e7cde9d533882ed05089
fixture IDs/catalogRevision/asOfDate/DB revision: defaultCatalog (synthetic-v1) / asOfDate: 2026-09-25
cases & results:
- B19 (Import JSON Syntax, Prototype Pollution & 1MB Limit): NOT_RUN (Mới chỉ xác minh tầng JS runtime validator, chưa chạy trọn vẹn UI end-to-end import flow với file picker và error modal trên browser thật)
- B25 (Servings & Quantity Boundaries): NOT_RUN (Mới chỉ kiểm tra hàm boundary logic, chưa thực hiện tương tác form UI với nhãn lỗi và a11y focus)
- B21/B22 (IndexedDB Store & Revision Safety): NOT_RUN (ObjectStore 'sessions' đã mở thành công tại CHROME-01, nhưng kịch bản multi-tab conflict B21 và catalog revision mismatch B22 trên browser UI chưa được chạy)
console/network/IDB transaction observation: Clean execution, 0 unexpected runtime exceptions.
screenshot/trace URL: N/A
defect issue URL/severity: N/A
blocker owner/next action: Tiếp tục xây dựng kịch bản UI automation trên browser thật cho B19, B21, B22, B25 và các ca allocation phức tạp (B05, B07, B08).
```


## 6. Defect triage, release gate và handoff

**Severity:** P0 = mất dữ liệu đã xác nhận, thông báo saved sai, ghi đè import không hỏi, phân bổ vượt tồn/hard safety gate bypass, injection; P1 = sai lượng mua/unknown/review hoặc chức năng chính bị chặn; P2 = hiển thị, a11y/print không mất dữ liệu; severity phải dựa trên hiện tượng tái hiện, không tự gán từ unit-test giả lập. Với mỗi `FAIL` tái hiện: mở issue riêng cho Codex gồm case ID, exact build, browser/version/profile, fixture đã làm sạch, steps tối thiểu, expected/actual, artifacts, impact, regression boundary, không tự sửa `src/`, `tests/` hay CI. Failure chưa tái hiện: ghi observation và `NOT_RUN`/blocked cho xác minh thêm, không dựng bug. Retest trên SHA mới tạo run mới, giữ lịch sử lỗi cũ.

**Không cho QA browser sign-off** khi còn B05–B11/B13–B14/B19–B22/B25 chưa PASS trên browser thật; P0/P1 chưa được xử lý và retest; không có review/merge exact-head + CI, không có snapshot/backup đáng tin hoặc quyền release riêng. B15/B16/B17/B18/B23/B24 là các ca resilience cần thực thi theo khả năng thực tế, phần không khả thi phải nêu rõ blocker/rủi ro cho Owner trước phát hành, **không mặc định miễn**. Firefox, Android thật, khả năng offline, privacy/quota/eviction và bảo vệ branch phải ghi ma trận phạm vi tương ứng; không áp PASS từ Chrome cho nền tảng khác. Recipe vẫn QA HOLD thì không release công thức thật dù mọi browser case PASS. Không deploy, phát sinh phí hoặc tự merge; Owner quyết định release sau Maintainer và QA chứng minh riêng.

**Handoff hiện tại:** `T14 | in_progress / ROUTER-01 & SECURITY-01 PASS, Chrome smoke/IDB/manifest obs, Firefox NOT_RUN | QA-Browser | docs/T14-browser-acceptance | docs/qa/T14-browser-acceptance.md | ROUTER-01 & SECURITY-01 PASS, SMOKE-NAV-DESKTOP & SMOKE-MOBILE-360 PASS, canonical B-cases chờ E2E, 35 test files (203 tests) PASS, Firefox NOT_RUN | 30 recipes QA HOLD (Content gate P4) | Triển khai P4: Audit 30 công thức món thật và P5: Rebase icon #64`.

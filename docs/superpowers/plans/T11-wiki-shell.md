# T11 — Thiết kế wiki công thức tiếng Việt (chỉ tài liệu)

**Issue:** #46 · **Owner:** Dev-T11-Wiki · **Trạng thái:** đề xuất, chờ Maintainer review thiết kế/API; KHÔNG cho phép triển khai code hoặc phát hành bằng tài liệu này. **Baseline đã đọc:** `main` `6c451e5392be9ff97b702cc04ebe93fef29d565f` (2026-09-21), `AGENTS.md`, README, `docs/decisions.md`, toàn bộ `docs/planning/`, `docs/task-board.md`, Round 2 dispatch, quy chế handoff, Issue #46, các PR đang mở và type/validator/build thực tế. Snapshot có thể thay đổi: kiểm tra lại HEAD/PR/CI trước PR code.

## 1. Mục tiêu, hiện trạng và ranh giới

Mục tiêu: người đọc tìm, duyệt và mở trang chi tiết món Việt bằng bàn phím/điện thoại; mọi món xuất hiện trên web phải thực sự được phép xuất bản, có nguồn và nội dung được biên tập, duyệt phù hợp. Người đọc không được nhầm hồ sơ nghiên cứu hoặc fixture với công thức đã thẩm định. MVP wiki là **read-only**, không tự thêm món vào thực đơn/giỏ, không tự sinh hướng dẫn hay xác nhận an toàn.

**Thực tế tại baseline:** ba batch nghiên cứu A/B/C merge chỉ dưới dạng Markdown; 30/30 hồ sơ QA HOLD, 0 công thức verified/published, 0 quyền tái sử dụng văn bản/ảnh đã xác nhận. `content/` chưa tồn tại trên `main`; AGY PR #30/#33 chỉ đang draft ingredient/source pointers, 0 recipe. `src/App.tsx` là homepage tối thiểu; chưa có router hay wiki. `scripts/validate-content.ts` chỉ gọi `validateBundle`, đếm nội dung hợp schema; `npm run build` chưa có public-catalog manifest hoặc kiểm tra không rò rỉ. Không suy rằng schema-valid, `status:'verified'` tự khai, source URL truy cập được, hoặc PR nghiên cứu đã merge đồng nghĩa quyền/QA đạt.

**Phạm vi PR hiện tại:** chỉ file `docs/superpowers/plans/T11-wiki-shell.md` trên branch `docs/T11-wiki-shell-design`. Không sửa `src/App.tsx`, router, build config, package/lockfile, schema, validator, `content/`, AGY, T12, QA, board hay ADR. Sau thiết kế/API được Maintainer duyệt, một PR **khác**, nhánh mới từ `main` sạch, mới được viết test-first trong `src/features/wiki/` + `tests/features/wiki/`; việc tích hợp router/manifest/build thuộc owner riêng, cần chấp thuận và bằng chứng PR riêng. Không self-merge, không deploy.

## 2. Phương án và quyết định đề xuất

- **A — public catalog đã lọc ở build (đề xuất):** pipeline phía build xét toàn bộ bundle, bằng chứng QA/quyền và release metadata, tạo manifest/chỉ xuất các bản ghi đạt cổng. Wiki đọc manifest công khai thay vì tải thẳng `content/`. 0 món đạt => manifest rỗng và UI empty state. Ưu điểm: chống leak dữ liệu nghiên cứu vào bundle và có thể audit; nhược: cần một integration owner viết pipeline/metadata ngoài phạm vi T11 và chờ review.
- **B — tải mọi recipe lên browser rồi ẩn món chưa duyệt:** dễ làm nhưng dữ liệu HOLD/fixture vẫn nằm trong JS/network/sourcemap; **không chấp nhận**.
- **C — tĩnh hoàn toàn, chỉ hiển thị thông báo chưa có món:** an toàn khi chưa có dữ liệu, nhưng thiếu ranh giới API/test cho catalog được duyệt sau này; chỉ dùng làm trạng thái mặc định của A.

Đề xuất chọn A với **fail closed**: cho đến khi pipeline có bằng chứng, bản production chỉ có shell rỗng, không import hoặc gửi bất kỳ recipe thật/fixture nào. Không thêm dependency/router/UI kit để dựng tài liệu. Phần SEO Recipe/JSON-LD, sitemap URL món và ảnh chỉ được xét ở release riêng sau QA/rights; không sinh giả dữ liệu cấu trúc cho món HOLD hoặc fixture.

## 3. Hợp đồng dữ liệu thực tế và publish gate

**Type v1 hiện có:** `Recipe.status = fixture | draft | researched | reviewed | verified | published`; các trường `id`, `titleVi`, `sourceIds`, `reviewedBy`, `reviewedAt`, `safetyReview`, ingredients/steps, `nutrition.status`; `Source` chứa `id`, `title`, `url`, `rightsStatus = unknown | link-only | permission-granted | open-license | public-domain`, `rightsEvidence`. `validateRecipe` yêu cầu reviewer/safety/step cho `verified` **hoặc** `published`, nhưng không chứng nhận quyền biên tập thực; `validateBundle` kiểm ID trùng và tham chiếu, không làm QA thực địa. V1 **không có** giấy phép riêng cho văn bản công thức do nhóm viết, ảnh hay quyết định xuất bản gắn với phiên bản nội dung; vì vậy không giả định một trường hiện có chứng minh mọi quyền.

**Đề xuất kiểu API ở mức thiết kế, chưa phải code/schema:**

```ts
// Được tạo trên build từ dữ liệu đã QA, không nhận raw research ở client.
type WikiCatalogManifest = {
  schemaVersion: 1;
  catalogRevision: string;         // SHA/digest kiểm chứng được, không tự gán ngày hiện tại
  recipes: WikiPublicSummary[];    // duy nhất các bản ghi pass gate
};
type WikiPublicSummary = {
  id: string;
  titleVi: string;
  mealTypes: Recipe['mealTypes'];
  // Chỉ những metadata có nguồn/QA và quyền hiển thị phù hợp mới được thêm.
};
type WikiDetailResult =
  | { kind: 'ready'; recipe: WikiApprovedDetail }
  | { kind: 'not-found' }
  | { kind: 'invalid-catalog' };
// WikiApprovedDetail là projection đã duyệt; không truyền thẳng mọi field Recipe.
// Names/routes/metadata adapter này cần Maintainer chốt trước code.
```

**Điều kiện bắt buộc để xuất mỗi bản ghi:**

1. Đọc source bundle thật theo frozen T02 v1, `validateBundle` hợp lệ, reject duplicate `id` ngay cả khi có hai file khác đường dẫn; ingredient/source references resolve. Reject invalid verified candidate, không âm thầm bỏ qua để CI vẫn xanh. Không chọn recipe bằng tên file, số lượng batch hoặc lời khẳng định trong PR.
2. **Chỉ `status === 'verified'` chính xác** mới được xét, không nâng `fixture`, `draft`, `researched`, `reviewed`; không tự xem `published` là tương đương `verified` vì Issue #46 yêu cầu strict verified-only. Nếu cần chuyển trạng thái đã published, Maintainer/AGY quyết định chính sách/ADR riêng trước khi đổi filter.
3. `reviewedBy/reviewedAt` và `safetyReview` hợp lệ, nội dung steps/định lượng/ID tham chiếu đã qua semantic validator **và** có bản ghi QA độc lập phê duyệt đúng recipe ID + content revision; không suy reviewer từ trường tự nhập. Thiếu QA, source ID hoặc provenance exact-version => không public.
4. Mọi source liên quan tồn tại, URL hợp lệ và metadata nguồn được reviewer kiểm tra. `rightsStatus:'unknown'` không chứng minh quyền; `link-only` chỉ được phép hiển thị liên kết/trích dẫn tên nguồn, tuyệt đối không cho phép chép nguyên văn hoặc dùng ảnh nguồn. `permission-granted/open-license/public-domain` cần `rightsEvidence` đã được người phụ trách kiểm tra, xác định đúng **loại tài sản, phạm vi, điều kiện và phiên bản**, không chỉ boolean/chuỗi claim. Quyền với bài gốc không tự cấp quyền cho ảnh nhúng của bên thứ ba.
5. **Quyền và biên tập bản thân text/asset xuất bản:** yêu cầu hồ sơ tách biệt (content revision/digest, tác giả hoặc cách biên soạn độc lập, quyền sử dụng, người và thời điểm review, nếu có ảnh thì asset ID + chủ sở hữu + license/các điều kiện + bằng chứng). V1 chưa chứa hợp đồng này: Maintainer phải giao integration owner bổ sung metadata/ADR hoặc manifest approval ngoài T11. Cho tới lúc đó không đưa chi tiết món thật lên production. Không tạo placeholder giả là ảnh món.
6. Quyết định release/publication của Owner và QA liên quan đã có chứng cứ đúng phiên bản; kỹ thuật gate/CI **không** thay thế đánh giá pháp lý/an toàn. Nếu thiếu bất kỳ chứng cứ nào, build catalog cho món ấy phải fail/hold theo quy tắc tích hợp và không đưa món vào manifest. 30 HOLD hiện tại dẫn tới đúng **0 bản ghi public**.

**Bằng chứng manifest bắt buộc trong PR tích hợp của owner build (chưa thực hiện):** log ghi input count, rejected count theo reason (không đẩy tên/hướng dẫn HOLD ra log public nếu nhạy cảm), approved IDs và source commit/digest; assert `approved IDs == manifest IDs`, ID duy nhất, `status === verified` và mọi QA/rights/revision refs tồn tại; build fail nếu verified candidate thiếu metadata. Kiểm tra `dist/` thực tế gồm HTML, JS chunks, static JSON, preload, source maps, sitemap, Recipe JSON-LD và asset: không có ID/title/steps/ảnh/nội dung fixture/HOLD. Không chỉ kiểm mảng React sau khi bundle đã chứa dữ liệu cấm. Định nghĩa policy không xuất source maps chứa content nếu chưa chứng minh an toàn. Test fixture verified chỉ ở `tests/`, build dependency graph/public output không được import nó; tắt release nếu audit không chứng minh được. Đối chiếu CI đúng HEAD + review quyền/QA độc lập trước release.

## 4. URL, màn hình và luồng tiếng Việt

Đường dẫn **đề xuất**, không tự cấu hình router: `/cong-thuc` là danh mục; `/cong-thuc?q=<encoded>` dùng cùng trang cho tìm kiếm; `/cong-thuc/:id` là chi tiết. Canonical id từ manifest, chỉ cho `id` đã được manifest duyệt; deep link không đoán/dò dữ liệu HOLD. Nút Back/Forward trả về query phù hợp, refresh URL giữ kết quả khi manifest khả dụng. Không dùng `#` fragment hoặc state-only làm permalink thay cho router khi chưa được giao. Query giới hạn chiều dài, decode và xử lý chuỗi lỗi an toàn; không coi HTML trong query là markup. Nếu thiếu owner route, UI là component nhận props có thể test độc lập trong harness, không tự edit `src/App.tsx`.

**Danh sách `/cong-thuc`:** `<main>` chứa H1 “Công thức nấu ăn”, đoạn giải thích chỉ công thức đã duyệt được hiển thị, form tìm kiếm có label “Tìm tên món”, nút “Tìm kiếm”, nút “Xóa tìm kiếm” chỉ xuất hiện khi có query, danh sách các card chỉ dùng title/meal label được duyệt và liên kết chi tiết. Không card nào có ảnh nguồn khi thiếu quyền; có thể bỏ hẳn vùng ảnh để danh sách sạch, hoặc fallback phi hình ảnh “Chưa có ảnh được phép sử dụng”. Không hiển thị tổng “30 món”, độ an toàn, sao cộng đồng, thời gian/kcal/độ khó/giá nếu không có bằng chứng riêng.

**Tìm kiếm:** giai đoạn đầu chỉ tìm trên `titleVi` đã duyệt; chuẩn hóa Unicode NFC, lowercase theo tiếng Việt, trim khoảng trắng, ổn định thứ tự theo title+ID. Không hứa tìm alias/ingredient vì frozen Recipe không chứa aliases và AGY catalog chưa được chấp thuận. Một query rỗng hiển thị toàn bộ approved catalog; query có text nhưng không match có trạng thái riêng. Nếu đề xuất tìm không dấu, phải test so khớp tiếng Việt và tránh nhập sai hàm ý/thay tên chuẩn, chỉ làm sau duyệt UX. Filter bữa tùy chọn chỉ dùng enum `mealTypes` thật và label Việt minh bạch; chưa cần thêm trong slice đầu.

**Chi tiết `/cong-thuc/:id`:** tên món, số suất gốc/dải cho phép chỉ khi đã kiểm chứng, nguyên liệu kèm số lượng/đơn vị thực, các bước theo thứ tự/ID, ghi chú an toàn **chỉ trích từ nội dung được QA duyệt**, trạng thái dinh dưỡng unknown nếu cần (“Chưa có dữ liệu dinh dưỡng được xác minh”, không số kcal), nguồn với tên và link hợp lệ; điều kiện ghi nhận quyền và tác giả/attribution chính xác từ approved projection. `Source.rightsStatus` không được diễn đạt thành “đã có bản quyền/được cấp phép” nếu chưa có kết luận kiểm duyệt cụ thể. Nguồn chỉ cho phép URL `http:`/`https:` sau parse, link ngoài mở an toàn (`rel="noopener noreferrer"` khi `target="_blank"`), không render HTML tùy ý. Không có CTA thêm món vào T12 cho đến khi giao interface và content gate riêng. ID không approved, kể cả raw research id trùng tên, cùng một trang not-found không lộ chi tiết.

**SEO:** khi catalog rỗng không tạo Recipe JSON-LD, rating/aggregateRating, ảnh giả hay sitemap món. Khi approved thật mới đề xuất data-to-SEO mapping do integration owner và reviewer xác minh (mỗi field có nguồn và publish policy); T11 code PR không sửa `index.html`/config.

## 5. Trạng thái UI / lỗi và copy chính xác

| State | Điều kiện | Giao diện/khả năng thao tác |
|---|---|---|
| `loading` | Đang tải manifest/detail; không có dữ liệu được duyệt trước đó đáng tin | “Đang tải danh sách công thức…” / “Đang tải công thức…”; status thông báo lịch sự; không flash fixture hoặc danh sách cũ. |
| `ready-empty` | Manifest hợp lệ, **0 approved recipes**, query rỗng | “Chưa có công thức nào được duyệt để hiển thị.” Có giải thích “Nội dung đang được kiểm tra nguồn và chất lượng”; không dùng card giả, không báo lỗi mạng. |
| `ready-results` | Manifest hợp lệ, có approved records match | Số kết quả đúng theo manifest đã duyệt và danh sách card có thể mở bằng bàn phím. |
| `search-empty` | Catalog đã tải hợp lệ, query khác rỗng, 0 match | “Không tìm thấy món phù hợp trong các công thức đã được duyệt.” Cho sửa/xóa từ khóa; không nhầm với chưa có recipe. |
| `not-found` | Detail ID sai, không được duyệt hoặc đã bị rút | “Không tìm thấy công thức đã được duyệt.” Liên kết trở lại danh sách; không tiết lộ trạng thái nội bộ/HOLD. |
| `load-error` | Lỗi mạng, offline chưa cache, timeout/parse lỗi | “Không tải được công thức. Kiểm tra kết nối và thử lại.” Có nút “Thử lại”; không hiển thị nhầm rỗng hay dùng dữ liệu cũ chưa xác thực. |
| `invalid-catalog` | Revision/chữ ký manifest, schema, source/detail map hoặc gate không khớp | “Dữ liệu công thức hiện chưa sẵn sàng. Vui lòng thử lại sau.” Không lấy raw content làm fallback; ghi lỗi kỹ thuật không chứa nội dung HOLD. |

Không dùng `localStorage` làm bypass gate; cache nếu có chỉ chấp nhận snapshot manifest/details đã duyệt và có revision phù hợp, không hứa hoạt động offline khi chưa có caching. Khi cập nhật/rút quyền hoặc thay revision, không phục hồi detail cũ chưa kiểm tra lại. Thao tác Retry chỉ chạy sau lỗi; disable/làm rõ loading nhiều lần, tránh race giữa query A/B hoặc detail ID cũ: response có revision/request key cũ không được ghi đè trạng thái mới.

## 6. Responsive và accessibility

**360 px:** layout một cột, padding nội dung hợp lý, `box-sizing:border-box`, child `min-width:0`, title/query/source URL được wrap; nút nhập và tìm kiếm xếp dọc nếu thiếu chỗ; card không có cột hình bắt buộc; text tiếng Việt dài có thể xuống dòng. Không dùng bảng cuộn ngang để đọc lượng nguyên liệu, không sticky bar che nội dung; 320 px nếu có thể vẫn tránh vỡ, nhưng acceptance chính thức 360 px. Desktop ≥768 px có thể dùng grid card 2–3 cột auto-fit; chiều rộng dòng chữ đủ đọc, không ngắt chữ cơ học.

Dùng landmark `<main>`, một H1/trang, heading tuyến tính H2/H3, `<form role="search">` với `<label htmlFor>` và button thật; mỗi card là `<article>` có anchor với tên món rõ nghĩa. Skip link “Bỏ qua đến nội dung chính”, focus indicator nhìn thấy, Tab/Shift+Tab/Enter hoạt động, không bẫy focus. Thay route bằng điều hướng phải đưa focus hợp lý vào H1/main và cung cấp tiêu đề trang, không reset focus khi gõ từng ký tự; Back/Forward khôi phục focus theo chiến lược định nghĩa/test được. `aria-live="polite"` cho loading/count/empty (tránh spam), `role="alert"` cho lỗi cần chú ý; spinner không là thông báo duy nhất. Không dùng màu làm ký hiệu duy nhất cho trạng thái. Liên kết nguồn có tên nguồn thay vì chỉ “Nhấn vào đây”; nhãn link ngoài nếu mở tab mới.

An toàn text: React text interpolation, không dùng `dangerouslySetInnerHTML`, `innerHTML`, parser Markdown/HTML raw cho title, steps, query hay URL; ký tự `<script>`/ảnh `onerror` phải được hiển thị thành văn bản không chạy. Nguồn URL dùng allowlist protocol và encoding path/query; image/asset chỉ sau rights gate và URL policy phù hợp. Không tạo hoặc sao chép ảnh trong task hiện tại.

## 7. Phân tách module và tích hợp có điều kiện

PR code tương lai (sau review): `src/features/wiki/` chứa presentation components, một adapter đọc **approved manifest/projection** và phép tìm deterministic; `tests/features/wiki/` chứa test riêng và fixture tổng hợp không import trong production. Chỉ nhận dữ liệu đã sàng lọc qua interface; không đọc trực tiếp `docs/research/`, `content/recipes/`, AGY branches hoặc `tests/fixtures` trong production. UI không chuyển trạng thái recipe, không tính kcal, không đánh giá dị ứng hay quyết định QA/quyền.

**Dependencies cần Maintainer phân owner:** (i) contract approved projection và manifest generator/build failure + dist audit, hiện chưa tồn tại; (ii) ghi QA/editorial rights/release per exact revision mà schema v1 chưa thể hiện; (iii) router và `src/App.tsx` integration, hiện do owner shared quyết định; (iv) release QA/Owner. Có thể code shell/test độc lập bằng manifest trống **chỉ khi** design/API được duyệt, không lén thay build/router. T07 recommendations, T12 menu và T13 checklist phải nhận cùng approved catalog/revision qua boundary riêng trước khi nối, không duplicate rule filter trong từng component.

## 8. Kế hoạch test-first cho PR code khác (chưa chạy)

1. **Gate/fixtures:** 0 verified + 30 research HOLD => production manifest [] và UI empty; `draft`, `researched`, `reviewed`, `published` và `fixture` từng loại đều không xuất hiện; một fixture giả `status:verified` chỉ được phép trong isolated tests khi đủ source/reviewer/safety và **giả lập** approved QA + quyền có kiểm soát, nhưng không bao giờ nằm trong public build. Thiếu/không resolve source, missing rights evidence/biên tập/license, missing exact QA revision, duplicate recipe/source ID, invalid instruction, metadata giả => fail closed, not-found hoặc CI fail theo loại lỗi; không claim fixture là món ăn thật.
2. **Manifest/dist audit:** `validateBundle` + external clearance proof phải cùng pass; eligible record thiếu proof khiến build fail; approved ID set equals public manifest; kiểm tra HTML/JS/JSON/source maps/SEO/assets ở output thực không chứa tên/ID/steps/HOLD/fixture/test-only images. Cần test âm chứng minh một fixture cố ý import nhầm làm build fail. Build manifest chưa có: kết quả test hiện là NOT_RUN/BLOCKED, không viết PASS.
3. **Danh mục và tìm kiếm:** catalog rỗng, kết quả có 1+ fixture test, search NFC/case/whitespace, query không khớp, từ khóa chứa HTML/control/URL quá dài, lọc trên approved subset duy nhất; thứ tự deterministic, count đúng, không gọi API/analytics ngoài phạm vi. Route ID approved mở đúng; ID HOLD/không tồn tại không lộ nội dung; back/forward/reload/query encoding đúng sau khi integration owner nối router.
4. **Trạng thái và an toàn:** loading, lỗi fetch/parse/offline/retry, stale revision/race, URL nguồn `javascript:`/`data:` bị từ chối, source HTTP(S) mở an toàn, malicious HTML trong title/step/search render như text; no photo fallback không tạo request tới ảnh của nguồn; nutrition `unknown` không sinh kcal, no structured data khi chưa release.
5. **DOM/a11y/viewport:** React Testing Library/JSDOM kiểm label, semantic roles, tab-order cơ bản, focus sau route, aria-live và alert; kiểm thủ công hoặc browser automation thực trên 360 px cho horizontal overflow/zoom/keyboard/Back-Forward/screenreader bởi T14 độc lập. Không gọi JSDOM là browser thực hoặc WCAG pass nếu chưa đo.

**Trình tự kiểm chứng sau khi gate được duyệt:** viết test và chạy RED thực, implement tối thiểu GREEN, chạy `npm ci`, `npm audit --audit-level=moderate`, `npm run typecheck`, `npm run lint`, `npm test -- --run`, `npm run build`; mở PR code riêng, kiểm exact HEAD và official CI; ghi PASS/FAIL/NOT_RUN trung thực. PR docs hiện tại không có code hoặc test mới nên **không tuyên bố đã chạy npm/DOM/browser/food QA**. Q22, Q23, Q24, Q28 và các case rò nội dung/rights riêng là acceptance của T11; T14 độc lập xác nhận browser thật.

## 9. Review decisions / blockers / rollback

Maintainer vui lòng chốt: **(R1)** strict `verified` vs `published` và chính sách khi trạng thái sau này đổi; **(R2)** owner/hình thức metadata QA + editorial text/ảnh/license gắn content digest và ai có quyền xuất bản; **(R3)** contract approved manifest/detail projection, policy build-fail và bằng chứng dist; **(R4)** owner router/App integration và route/query API; **(R5)** synthetic test harness cô lập (không demo fixture trong production). Nếu R1–R4 chưa rõ, T11 chỉ có thể hoàn thiện design và shell rỗng sau chấp thuận giới hạn; không dùng dữ liệu thật.

Rollback thiết kế: đóng PR docs này (không ảnh hưởng runtime). Rollback code sau này: revert PR feature và PR tích hợp riêng, giữ empty manifest default; không thay schema/session/content hay xóa dữ liệu người dùng. **Release gate:** Maintainer review exact diff/CI; QA xác minh từng món, nguồn/quyền/an toàn; Owner duyệt phát hành riêng; 30 món tiếp tục HOLD cho đến khi có chứng cứ khác.

# T13 — Checklist mua sắm và kết nối quy trình nấu (đề xuất thiết kế)

**Issue:** #47 · **Owner:** Dev-T13-Integration · **Trạng thái:** DESIGN ONLY, chờ Maintainer/Owner review; chưa có code T13, thanh toán hay giao diện phát hành. **Baseline kiểm tra:** `main` `6c451e5392be9ff97b702cc04ebe93fef29d565f` (2026-09-21). Chỉ sở hữu tài liệu này trong PR thiết kế. Các PR #41 (T08) và #42 (T12) đều DRAFT/chưa merge; Issue #44 (T09) còn mở, chưa có scheduler đã merge. T02/T05/T06/T10 là nền kỹ thuật đã merge. Ba hồ sơ research batch đã merge dưới dạng Markdown nhưng **30/30 QA HOLD, 0 món verified/published, không có chứng cứ quyền tái sử dụng ảnh/văn bản hoặc SKU/pack thật**. Chỉ dùng fixtures tổng hợp trong kiểm thử kín.

## 1. Mục tiêu, phạm vi và phương án

Mục tiêu: người dùng xem nguyên liệu **theo từng lần chọn món** và **tổng toàn thực đơn** từ cùng một phép phân bổ, nhận biết lượng thực thiếu và lượng dự kiến mua theo gói là hai đại lượng khác nhau, tự xác nhận tiến độ đi chợ, rồi xem thứ tự nấu chỉ khi scheduler có thông tin hợp lệ. Checklist là **bản ghi xác nhận của người dùng**, không phải đơn hàng, chứng từ thanh toán, bằng chứng an toàn thực phẩm hoặc cập nhật tồn kho tự động.

- **A — feature adapter thuần + checklist store riêng có điều kiện (đề xuất để review):** chỉ tiêu thụ đầu ra đã duyệt của các engine, giữ state/checklist có revision trong `src/features/checklist/`; UI T12 sở hữu chỗ lắp ghép. Có thể cung cấp backup sidecar riêng khi storage contract được duyệt. Không sửa frozen schema/T10 nhưng cần chính sách ràng buộc hai nơi lưu và fail-closed khi không thể ghi nguyên tử xuyên store.
- **B — mở rộng T10/session và backup chung:** trải nghiệm import/export nguyên khối, nhưng sửa hợp đồng và file của owner khác, cần ADR, migration, ownership bàn giao; không được thực hiện trong task T13 hiện tại.
- **C — chỉ giữ checklist trong React memory:** không phát sinh hợp đồng lưu trữ, nhưng mất sau reload; không đạt yêu cầu undo/reload/import bền vững nên chỉ có thể làm prototype được gắn nhãn *không lưu*.

**Đề xuất:** duyệt sơ đồ adapter A trước; *chưa* khóa cách lưu bền vững cho đến khi Maintainer quyết định A hay B và chấp nhận giới hạn nguyên tử/backup. Nếu quyết định này chưa được ghi nhận, phần checklist có persistence và toàn bộ code T13 vẫn BLOCKED. Không tự mở rộng T10, IndexedDB schema hiện có, UI/router hay backup JSON bằng cách lách validator.

## 2. Bản đồ contract — đã merge và chưa được phép coi là API

| Module / trạng thái thực | T13 đọc hoặc đề xuất nhận | Điều kiện bất biến / nơi chịu trách nhiệm |
|---|---|---|
| T02 v1 `src/domain/types.ts`, `contract.ts` — merged | `MenuSelection.selectionId` duy nhất theo *occurrence*; `Ingredient.id`, `form`, `skuId?`; `AllocationResult` với `snapshotId`, `inventorySnapshot`, `perDish`, `shopping`, `remaining`, `warnings`. | Frozen `ShoppingLine`: `requiredTotal`, `assignedFromStock`, `shortage`, `unknownStock`, `purchaseQuantity`, `consumers`. `purchaseQuantity` = **exact known shortage**, hoặc **null** khi unknown. Không bao giờ dùng để chỉ lượng gói. |
| T05 — merged | T12 dùng `scaleRecipe`/override đã được xác nhận trước phân bổ. | `review` cho `quantity:null` chặn kết quả; gia vị, thời gian, nhiệt độ không tự scale. T13 không đặt override thay người dùng. |
| T06 `allocateMenu({catalog,selections,inventorySnapshot,snapshotId,asOfDate})` — merged | Một `ValidationResult<AllocationResult>` thành công, đã `validateAllocationResult`; render `perDish` và `shopping.lines` từ **chính kết quả đó**. | `inventorySnapshot` là dữ liệu gốc; `remaining` chỉ là bản dẫn xuất hiển thị, không được đưa lại làm kho đầu vào. `consumers` là `selectionId`, không phải `recipeId`. Safe-unknown kể cả lot hết hạn vẫn làm lượng mua cuối cùng chưa rõ trong v1. Không phân bổ lô unsafe/hết hạn known. |
| T08 PR #41 — **design DRAFT, chưa có API được duyệt** | Ứng viên `aggregateShopping({allocation,ingredients,reviewedPacks}) -> ValidationResult<PurchasePlan>`; trường đề xuất `exactNeeded`, `buyQuantity`, `packCount`, `expectedSurplus`, `status`. | Chỉ tích hợp sau khi API thực được review/merge. Không tính gói từ `purchaseGroupId`, tên, alias, SKU không rõ hoặc tỷ lệ quy đổi thiếu nguồn. T13 không định nghĩa lại engine hay viết thuật toán làm tròn. |
| T10 `createSessionRepository()` — merged | `load(catalogRevision)`, `save({catalogRevision,selections,inventorySnapshot},{expectedRevision})`, `exportJson()`, `importJson(json,{catalogRevision,confirmReplace,expectedRevision})`. | SessionDraft chỉ có **ba** trường, envelope thêm format/schemaVersion/revision/savedAt; KHÔNG chứa checklist, `asOfDate`, `snapshotId`, physical stock hay derived result. `exportJson()` chỉ xuất phiên đã lưu; save thành công sau IDB transaction `oncomplete`; catalog mismatch/revision conflict phải dừng. |
| T12 PR #42 — **design DRAFT, UI chưa merge** | T12 đề xuất cung cấp selected date, catalog revision, original pantry, selections, runtime snapshot ID, latest allocation và trạng thái save/reevaluate. T13 trả view model/intent để T12 lắp UI. | T12 sở hữu trang Menu, App/router và điều khiển nhập kho. Runtime snapshot ID đổi khi kho sửa/reload; reload cần chọn lại `asOfDate` và tính lại. Không gắn checklist vào `SessionDraft`. |
| T09 Issue #44 — **proposal/chưa có scheduler merged** | Khi API được duyệt: nhận lịch DAG ứng với `selectionId` + phiên/menu hiện hành, explicit start/timezone, known durations và status lỗi/blocked. | Không phỏng đoán tên hàm hay kiểu trả về T09; missing/cycle prerequisite và resource conflict phải xử lý theo kết quả T09; thời lượng review/unknown => **BLOCKED**, không gán 0 phút. Không coi đánh dấu mua xong là chứng nhận nấu an toàn. |

Tài liệu kế hoạch `docs/planning/02_ARCHITECTURE_CONTRACTS.md` cũ có ví dụ `purchaseQuantity` làm tròn theo pack; **đoạn đó không phải contract runtime** và bị quy tắc frozen v1/validator thực tế thay thế. Khi T08/T09/T12 thay đổi interface trước lúc merge, đọc lại code/PR HEAD, cập nhật kế hoạch T13 bằng PR của chính owner, không ép họ theo chữ ký ứng viên ở trên.

## 3. View model và đường đi dữ liệu (ứng viên, KHÔNG phải code)

```ts
// Types cục bộ T13 sau design review; không thêm vào schema v1.
type ChecklistContext = {
  catalogRevision: string;
  sessionRevision: number | null; // null khi chưa có session được lưu
  snapshotId: string;            // runtime allocation ID, không bền qua reload
  asOfDate: string;              // ISO date do người dùng chọn lại sau reload
  inputFingerprint: string;      // nội dung canonical của original lots + selections + date + catalog
};
type ChecklistLine = {
  key: string; // exact ingredientId + form + SKU + unit + approved offer identity + consumer context
  ingredientId: string;
  form: string;
  skuId: string | null;
  consumers: string[];           // occurrence IDs từ T06, không suy từ recipeId
  requiredTotal: Quantity;
  assignedFromStock: Quantity;
  knownShortage: Quantity;
  unknownStock: boolean;
  exactNeeded: Quantity | null;
  buyQuantity: Quantity | null;  // riêng T08 nếu đã duyệt, không ghi đè purchaseQuantity v1
  purchasedSurplus: Quantity | null;
  status: 'nothing-needed' | 'unresolved' | 'ready' | 'user-checked';
  unresolvedReasons: string[];
};
type ChecklistProjection = {
  context: ChecklistContext;
  perDish: AllocationResult['perDish'];
  global: ChecklistLine[];
  cooking: 'unavailable' | 'blocked' | 'ready';
};
```

Hàm dự kiến `projectChecklist({allocation,validatedCatalog,approvedPurchasePlan?,context,confirmedDrinkSelections?,scheduleResult?}) -> Result<ChecklistProjection>` là **read-only**: xác thực allocation/schema, cùng snapshot/context của purchase plan, mapping ingredient canonical, form/SKU/đơn vị và consumers. Không gọi `allocateMenu` lần thứ hai, không cộng lại `perDish` với `shopping`, không suy mua từ `remaining`. Danh sách per-dish luôn có đủ `required/assigned/known shortage/unknown`; global là duy nhất từ `shopping.lines`, giữ nguyên IDs và consumer trace. Nếu T08 chưa có, chỉ có *exact-needed* khi known, tuyệt đối không dựng buy/pack/surplus giả.

**Key và revision:** `ingredientId` đơn lẻ chưa đủ vì hàng cùng tên nhưng form/SKU/đóng gói khác; key phải gắn đúng identity đã kiểm duyệt và các `selectionId` sử dụng. Không gộp raw/cooked, cà tươi/sốt, piece→g, pack→g, hay hai SKU dựa vào tên hoặc `purchaseGroupId`. Nếu engine T06 gộp theo ingredient ID nhưng catalog/offer không chứng minh được identity mua, dừng dòng ở `unresolved` thay vì tự chia số liệu global; báo contract gap cho Maintainer. Mọi thay đổi menu, khẩu phần, override, lot/date, catalog, offer hoặc lịch làm stale projection, vô hiệu hóa confirmation và dựng lại từ **kho gốc**. Fingerprint phải được tạo từ canonical validated inputs (không phải `snapshotId` hoặc hash trần không đối chiếu dữ liệu); cách serialize/version/so sánh cần quyết định khi duyệt persistence.

## 4. UX trạng thái và xác nhận mua/nhập kho

1. **Xem:** vùng theo món trước, sau đó tổng mua; mọi hàng hiển thị `Tổng cần / Đã phân bổ từ kho / Thiếu đã biết / Tồn chưa rõ / Chính xác cần thêm / Mua theo gói (nếu đủ chứng cứ) / Dư do mua gói / Món sử dụng`. Mobile 360 px dùng các khối có nhãn, text trạng thái không chỉ màu, không ẩn lượng thiết yếu trong bảng tràn ngang; label, focus và bàn phím rõ ràng; in giữ được đơn vị/nguồn trạng thái.
2. **Unresolved:** stock unknown => hiển thị known gap có giải thích nhưng `exactNeeded=null`, `buyQuantity=null`; thiếu SKU, form, chứng cứ pack, mismatched unit, review quantity, stale catalog/revision, expired safe-unknown => lý do riêng. Có known shortage + không có pack => vẫn hiển thị lượng thiếu chính xác, *không hiển thị số gói*. Theo gate T13, identity SKU/form thiếu cũng không đánh dấu `purchased` đã được chứng thực hoặc đề nghị tự nhập kho; cho phép ghi chú kiểm tra thủ công mà không biến nó thành hàng đã xác nhận. Không bịa giá, cửa hàng, hàng còn, dị ứng clearance hoặc yield.
3. **Đồ uống:** gợi ý chưa được người dùng thêm/duyệt khẩu phần không xuất hiện trong `selections`, shopping hay checklist. Chỉ khi người dùng chủ động thêm đồ uống và T12 tính lại toàn menu từ original inventory, T13 mới nhận dòng có `selectionId` mới. Hủy không tạo sự kiện hoặc sửa kho.
4. **Chọn 'Đã mua':** chỉ áp dụng dòng `ready`, do người dùng chủ động khai báo **thực tế đã mua đúng hàng/form/SKU và số lượng thực nhận**, không tự suy bằng click hay pack plan. Nút gửi lệnh `setChecked(true, actionId, expectedChecklistRevision, currentContext)`; pending disable, ghi thành công mới hiện `Đã đánh dấu theo xác nhận của bạn`. `actionId` duy nhất cho *một ý định người dùng*, retry/double-click dùng lại ID và là no-op khi đã checked; không toggle hai lần hoặc cộng dồn `quantityPurchased`. Click mới khi đã checked cũng no-op; **Hoàn tác** là thao tác riêng với actionId mới và revision khớp, không trừ kho. Nếu không có persistence đã duyệt, UI phải ghi `Chưa lưu` và không quảng cáo hoàn thành lâu dài.
5. **Nhập kho sau mua:** checklist checked **không** sửa `InventoryLot`, không làm tăng tồn khả dụng, không chứng minh thực phẩm ăn được. Chỉ thao tác riêng `Xác nhận hàng đã nhận và nhập kho` của người dùng (qua T12/owner của kho) mới được nhập số lượng thực, đơn vị tương thích, chính xác form/SKU, lot ID mới, ngày hạn nếu có và safetyStatus do người dùng khai; kiểm tra revision, lưu original snapshot mới qua T10, sau khi transaction thành công mới reallocate với snapshot mới. Không dùng số lượng mua theo kế hoạch thay lượng thực nhận; không tự trừ tồn sau nấu/draft. Nếu chưa có API nhập kho được duyệt, chỉ hiển thị hướng dẫn/intent, **không ghi**.
6. **Nấu:** trình tự theo từng `selectionId` chỉ từ T09 accepted schedule gắn đúng context. Thiếu thời gian, dependency, dụng cụ/capacity, thông tin safety review hoặc lỗi DAG => hiển thị `Chưa lập được lịch — cần rà soát`, không hiện thời điểm hoàn tất chính xác. Không tự đoán nhiệt độ, an toàn bảo quản, song song hóa hoặc claim `ready` từ việc checked hàng mua.

## 5. Trạng thái, idempotence, undo và persistence — cổng kiến trúc bắt buộc

T10 **không có API checklist và envelope không nhận trường lạ**. Đề xuất thiết kế A cần Maintainer xác nhận trước khi code: state cục bộ T13 được version hóa, lưu trong store feature riêng bằng **một** readwrite transaction chứa cả event idempotency keys và state revision (compare-and-set/expected revision); hai tab hoặc retry cùng key chỉ tạo **một** transition. Không dùng localStorage như nguồn thật; khi storage lỗi/quota/security, không hiện badge `Đã lưu`. Pending/double-click được vô hiệu ở UI nhưng không thay thế bảo đảm transaction. Trạng thái tối thiểu: `unresolved -> ready -> checked`, `checked -> ready` bởi undo; reset riêng cần xác nhận, tránh mất ghi chú và không phát sinh purchase event.

**Ranh giới nguyên tử:** T13 feature-store và T10 session store không có transaction chung theo API hiện tại. Không hứa hai nguồn nhất quán nguyên tử. Mọi checklist entry mang `catalogRevision`, validated original input identity, selected `asOfDate`, session revision khi có, proof identity của offer nếu dùng; thao tác yêu cầu so với phiên hiện hành. Nếu T10 save xảy ra nhưng checklist write thất bại hoặc ngược lại, chuyển `STALE/UNSAVED`, ngăn confirmation, đọc lại cả hai và cho người dùng chọn **reconcile/undo/reset** sau khi đối chiếu, không tự áp event lên phiên mới. Không lấy runtime `snapshotId` đổi sau reload làm khóa bền duy nhất. Nếu không chấp nhận giới hạn trên, lựa chọn B phải được owner T10 + Maintainer lập ADR/migration và bàn giao phạm vi trước implementation.

**Reload:** T10 `load(currentCatalogRevision)`; nếu lỗi hoặc `needsReevaluation`, cấm áp checklist cũ. Khi session hợp lệ, yêu cầu chọn lại ngày, chạy fresh T06 và khi có T08/T09 thì reproject; đọc store T13, đối chiếu toàn bộ identity/revision/context và cho người dùng xác nhận khôi phục. Mismatch/missing source/form/SKU/pack => giữ bản cũ để export/undo nếu có thể, nhưng đánh dấu `unresolved`, không tự hiển thị checked trong context mới. Không tái trừ hoặc tái cộng bất cứ lượng nào.

**Export:** T10 `exportJson()` chỉ chứa phiên **đã lưu**, không chứa checklist hay unsaved edits. Phương án A đề xuất nút export sidecar checklist riêng với metadata schemaVersion, context, validated state và events (size-bound, user initiated, no secrets); UI thông báo **hai tệp riêng, không phải backup đồng bộ nguyên khối** và chỉ phát thông báo thành công sau khi từng thao tác thực sự thành công. Nếu chưa có sidecar implementation, UI nói `Checklist chưa có chức năng sao lưu`, không claim T10 backup bao gồm nó.

**Import:** gọi T10 `importJson` với current catalog và xác nhận ghi đè + `expectedRevision`; nếu FAIL thì không động vào checklist. Sau khi session import thành công, *không tự đưa trạng thái checked cũ sang phiên mới*: đặt `needsReevaluation`, chọn lại ngày và fresh allocation. Nếu người dùng chọn import sidecar riêng, kiểm schema/version/byte size/prototype keys, equality của original inputs và catalog/selection/offer identity, ngày, trạng thái nguồn; yêu cầu xác nhận thay thế và revision, rồi phục hồi có điều kiện và yêu cầu user re-confirm. Import T10 làm revision mới nên không đòi revision số cũ bằng nhau một cách máy móc: phải so nội dung nguyên bản và lập binding mới có xác nhận; không nhận chỉ từ filename/snapshotId. Không thể phục hồi nguyên tử cả hai backup với T10 v1: nếu nửa sau lỗi, báo `PARTIAL_RESTORE/BLOCKED`, để session đã import nguyên vẹn, checklist không được công bố là đã phục hồi. Import/restore không tạo sự kiện mua hoặc nhập kho.

**Mất dữ liệu, thay đổi nhanh:** edit/remove menu làm stale và giữ lịch sử checked tách biệt để người dùng xử lý, không mang tình trạng đã mua của SKU khác sang dòng mới. Save T10 của draft cũ hoàn tất sau edit mới phải hiển thị `Đã lưu phiên bản cũ; thay đổi hiện tại chưa lưu`. Reset cần hộp thoại và tự kiểm tra save sau reset; không thể undo nếu dữ liệu backup đã mất phải nói rõ.

## 6. Ma trận test TDD cho PR code *sau khi tất cả gate đạt*

| Case | Fixture/chuyển trạng thái | Kết quả phải kiểm chứng |
|---|---|---|
| Q04/Q33 | 800 g + 400 g, original safe lot 1.000 g | per-dish/global cùng result: required 1.200, assigned 1.000, shortage/purchaseQuantity 200 g, hai `selectionId`; gọi projection lặp không trừ tiếp. |
| Q11 | thiếu 200 g, synthetic offer cùng form/SKU có bằng chứng giả lập pack 300 g | T06 exact 200 g bất biến; chỉ T08 approved derived buy 300, surplus 100; không tự checked hoặc tồn tăng. |
| Q07/Q08/Q18/Q34 | unknown vs known zero; expired safe unknown; unsafe/expired known | unknown=>purchaseQuantity/exactNeeded/buy null, known gap ghi riêng; zero=>known shortage; không dùng lot unsafe/hết hạn. |
| Q10/identity | thiếu SKU/form, sai form, SKU khác, sai unit, cùng purchaseGroupId nhưng khác raw/cooked | unresolved, không auto-group/check/receipt; original consumer trace còn; không bịa quy đổi. |
| Q30/idempotence | double click, retry cùng actionId, hai tab cạnh tranh revision, undo rồi retry | cùng intent ghi tối đa một transition; duplicate no-op; stale revision conflict rõ; undo là action riêng, quantityPurchased không cộng hai lần. |
| Draft/physical | edit/remove, tick, undo, reload, nhập hàng thật có confirm | original lots không thay bởi draft/tick; nhập chỉ sau form/SKU/actual qty + T10 transaction success; reallocate từ kho gốc mới một lần. |
| Q19–Q21/Q29 | reload, quota/blocked/failed save; stale catalog, import JSON lỗi, import session rồi sidecar không hợp | không báo saved/checked sai; sidecar tách riêng; confirmReplace+revision; restore partial phải báo lỗi và không giả đồng bộ. |
| Q31/Q32 | gợi ý đồ uống rồi hủy, sau đó thêm rõ ràng | hủy không thay list; thêm tạo `selectionId` mới, phân bổ toàn menu lại không vượt tồn. |
| T09/Q15–Q17 | missing/review duration, cycle, thiết bị tranh chấp, unknown safety | lịch BLOCKED hoặc lỗi được hiển thị; không ước tính 0 phút, giả nhiệt độ/hoàn tất. |
| Q23/Q24/Q28 | offline/no cache, 360px, keyboard/focus/print, không có giá/ảnh | fallback trung thực, không mất đơn vị/consumer/warnings, không bịa giá; physical browser do T14 thử thật. |

Viết RED test thực trước code và lưu dấu vết; sau đó GREEN và `npm ci`, `npm audit --audit-level=moderate`, `npm run typecheck`, `npm run lint`, `npm test -- --run`, `npm run build`, exact-head CI. Test fixture không chứng minh SKU thực, an toàn món, IDB trên browser thật hoặc backup hai store nguyên tử; T14 độc lập kiểm tra Chromium/Firefox/360px/quota/offline/print với kết quả PASS/FAIL/NOT_RUN. Không quảng bá 30 món HOLD.

## 7. Blocker, quyết định cần review, file boundary và bước tiếp

1. **Maintainer T08 #41:** duyệt chính xác API/status/precision; nguyên tắc một SKU/form/pack có nguồn; quyết định xử lý known shortage nhưng thiếu gói. T08 code phải được merge trước T13 code; real pack đợi AGY/QA xác minh.
2. **Maintainer T09 #44 và T12 #42:** nhận được API thực và hai code PR đã review/merge, thống nhất ownership hook/intent, scheduler context, 360px/print. Không sửa `src/App.tsx`, router, `src/pages/`, `src/domain/*`, `src/repositories/session.ts`, schema, AGY/QA/board hoặc PR khác.
3. **Maintainer/Owner ADR cho checklist persistence:** chốt A sidecar + fail-closed limitations hay B T10 adapter migration, quyết định bảo toàn trạng thái mua sau import và cách xác nhận nhập kho thực. Nếu thay shared contract/UX cơ bản cần Owner quyết; nếu không có quyết định, giữ code BLOCKED, không thay đổi schema lén lút.
4. **Engineering PR riêng sau tất cả gate:** tạo branch mới từ `main` sạch, chỉ thêm `src/features/checklist/` và `tests/features/checklist/`, đọc lại HEAD/API thật, TDD, full CI, Maintainer review. Mọi tích hợp UI shared cần owner T12 bàn giao hoặc PR tích hợp riêng; không chiếm file. Không tự merge, thanh toán, purchase API, publish hoặc deploy.

**Rollback tài liệu:** đóng PR thiết kế chỉ loại bỏ một Markdown mới, không ảnh hưởng runtime hay session. **Trạng thái nghiệm thu:** PR thiết kế mở là `review` cho *design*; toàn task T13/code `blocked` cho đến khi dependencies, ADR và tests/CI thực đạt. `done` chỉ sau code merge + acceptance + main CI, không tính tài liệu thiết kế như sản phẩm đã chạy.

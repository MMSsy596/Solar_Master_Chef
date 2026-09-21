# T13 — Thiết kế checklist mua sắm và tích hợp lịch nấu

**Issue:** #47 · **Owner:** Dev-T13-Integration · **Trạng thái:** `review` cho thiết kế, `blocked` cho code. **Mốc kiểm tra mới:** `main` `a28cd1da96f8408843dde1a609012d843573231c`, ngày 2026-09-21. PR thiết kế #54 mở trên `docs/T13-checklist-integration-design`; chỉ file này thuộc quyền sửa. PR #41 **đã merge** `4c7b3d3505b737426e9b534f9f140a5ababf4119`: Maintainer chấp nhận D1–D7 **chỉ cho engine T08 thuần với fixtures synthetic**, không cấp quyền sử dụng pack/SKU thật. T08 code, T09 code và T12 code **chưa được xác minh merge** tại mốc này. T12 design #42 vẫn draft; T09 #44 mới có API proposal chưa được duyệt. T02/T05/T06/T10 đã merge; AGY #30 chỉ là 7 input tạm và 30 URL, #33 chưa đồng bộ/merge. QA #29 chỉ là báo cáo; 30/30 món HOLD, 0 verified/published, không có chứng cứ SKU/pack thật, quyền ảnh/nguyên văn hay thử bếp. Không phát hành fixtures.

## 1. Mục tiêu và ranh giới

Hiển thị nguyên liệu **theo từng occurrence `selectionId`** và **tổng toàn menu** từ một T06 `AllocationResult`; phân biệt lượng thiếu đã biết, lượng mua theo gói và phần dư. Người dùng tự xác nhận món/đồ uống, ghi nhận hàng thực sự mua, hoàn tác checklist và **tách riêng** hành động nhập hàng thực nhận vào kho. Chỉ dùng lịch nấu khi API T09 được review/merge và kết quả có đủ thông tin. Checklist không phải đơn hàng, thanh toán, chứng cứ SKU/dị ứng/an toàn hay phép trừ/cộng kho.

Phương án thiết kế: **A — feature adapter thuần** trong `src/features/checklist/` chiếu các engine đã nghiệm thu, UI T12 hoặc integrator được giao nối vào sau. Muốn trạng thái bền qua reload có thể thêm sidecar feature-owned lưu có revision, idempotency và backup riêng, nhưng chưa được duyệt. **B — mở rộng T10/session/backup đồng bộ** cần Maintainer lập ADR, owner T10 bàn giao, migration/test và Owner duyệt nếu thay đổi hợp đồng/UX quan trọng; không sửa T10 trong PR này. **C — memory-only** chỉ là prototype phải ghi rõ 'Chưa lưu', không đáp ứng yêu cầu phục hồi checklist lâu dài. Đề xuất duyệt A ở mức adapter read-only; việc ghi bền vững và code T13 vẫn BLOCKED cho đến khi Maintainer/Owner chốt A-vs-B cùng giới hạn nguyên tử, backup và owner. Không tự lách validator bằng thêm trường vào SessionDraft v1.

## 2. Bản đồ contract và trạng thái xác minh

| Nguồn | Giao diện T13 tiêu thụ | Quy tắc và gate |
|---|---|---|
| T02 `types.ts`/`contract.ts` — merged | `MenuSelection.selectionId`, `Ingredient.id/form/skuId?`, `AllocationResult {snapshotId,inventorySnapshot,perDish,shopping,remaining,warnings}`. | `ShoppingLine` có `requiredTotal`, `assignedFromStock`, `shortage`, `unknownStock`, `purchaseQuantity`, `consumers`. Frozen v1: known `purchaseQuantity=shortage`; unknown `purchaseQuantity=null`. Không ghi đè bằng pack-rounded buy. |
| T05/T06 — merged | T12 giải quyết review overrides trước; `allocateMenu({catalog,selections,inventorySnapshot,snapshotId,asOfDate})` trả `ValidationResult<AllocationResult>`. | Chỉ kết quả đã validate, sinh từ **original** inventory; `remaining` là derived không tái nhập làm kho. `consumers` chính là IDs occurrence, không phải recipe IDs. Safe unknown, kể cả expired safe unknown theo v1, làm final purchase unresolved; known unsafe/expired không cấp phát. |
| T08 design #41 — **MERGED, D1–D7 accepted synthetic-only** | Candidate `aggregateShopping({allocation,ingredients,sources,reviewedPacks,eligibleSelectionIds}) -> ValidationResult<PurchasePlan>`. Derived `exactNeeded/buyQuantity/packCount/expectedSurplus/status`. | Chữ ký **đề xuất trong tài liệu**, chưa gọi được cho tới khi T08 code PR riêng được review/merge. D1 exact ID/form/SKU; D2 unknown ưu tiên; D3 thiếu pack vẫn thấy exact known need nhưng buy null; D4 chỉ safe integer base g/ml/piece, fractional `unresolved-precision`; D5 metadata reviewer/source do caller nhập **không phải chứng cứ** real pack; D6 explicit selection whitelist từ upstream không là kiểm chứng bảo mật; D7 không đổi frozen contracts. No purchaseGroup/alias/g↔ml/piece→g/raw→cooked. |
| T10 — merged | `createSessionRepository().load(catalogRevision)`, `.save({catalogRevision,selections,inventorySnapshot},{expectedRevision})`, `.exportJson()`, `.importJson(json,{catalogRevision,confirmReplace,expectedRevision})`. | Chỉ ba trường draft được lưu; envelope thêm format/schemaVersion/revision/savedAt. Không có checklist, `asOfDate`, durable `snapshotId`, physical inventory, allocation, chosen pack. Export chỉ phiên **đã lưu**, không gồm unsaved edits/checklist. Thành công sau transaction `oncomplete`; revision/catalog mismatch dừng. |
| T12 design #42 — DRAFT | Đề xuất cung cấp selections, original pantry, catalog revision, ngày người dùng chọn, runtime snapshotId, một allocation hiện hành và trạng thái save/re-evaluation. T13 trả projection/intent; T12 hoặc integrator sở hữu UI nhận hàng. | T10 không persist ngày/ID; sau reload/import phải yêu cầu chọn lại `asOfDate`, tạo runtime ID mới và chạy lại T06. Draft acknowledgment không phải xác nhận đã mua/nhập kho. Không chiếm `App.tsx`, router hoặc file trang T12 khi chưa được phân owner. |
| T09 Issue #44 — chỉ API proposal | Ứng viên module-local annotations `(selectionId,stepId)`, explicit `start.isoWithOffset` + `timeZone`, `ScheduleResult` phân biệt `INVALID`, `BLOCKED`, `READY`. | Chưa có API accepted/engine merge; không compile against proposed signature. Thiếu stage, prerequisite, active/passive time đã duyệt, an toàn hoặc dụng cụ => blocked/error, không gán 0 phút. First synthetic scheduler dự kiến serial-only, chưa phải lịch tối ưu/chứng nhận an toàn. |

Tài liệu lịch sử `docs/planning/02_ARCHITECTURE_CONTRACTS.md` có ví dụ làm tròn v1 `purchaseQuantity`; **validator T02 đã merge mới là hợp đồng thực**, giữ exact shortage/null. Nếu T08/T09/T12 HEAD/API thay đổi trước merge, đọc lại và chỉ điều chỉnh tài liệu/code thuộc owner T13 bằng PR riêng thích hợp.

## 3. Projection API ứng viên — không phải code đã chạy

```ts
type ChecklistContext = {
  catalogRevision: string;
  sessionRevision: number | null;
  snapshotId: string;             // runtime only; KHÔNG là durable key
  asOfDate: string;               // reselect after reload/import
  inputFingerprint: string;       // canonical validated original lots, selections, date, catalog + offer identity
};
type ChecklistLine = {
  key: string;                    // exact ingredient/form/SKU/unit/offer identity + consumers
  ingredientId: string; form: string; skuId: string | null;
  consumers: string[];            // selectionId occurrence, giữ provenance
  requiredTotal: Quantity; assignedFromStock: Quantity;
  knownShortage: Quantity; unknownStock: boolean;
  exactNeeded: Quantity | null;   // null nếu unknown
  buyQuantity: Quantity | null;  // derived T08 only, never frozen purchaseQuantity
  packCount: number | null; expectedSurplus: Quantity | null;
  status: 'nothing-needed' | 'unresolved' | 'ready' | 'user-checked';
  unresolvedReasons: string[];
};
type ChecklistProjection = {
  context: ChecklistContext;
  perDish: AllocationResult['perDish'];
  global: ChecklistLine[];
  cooking: 'unavailable' | 'blocked' | 'ready';
};
// Candidate ONLY: projectChecklist({allocation,validatedCatalog,purchasePlan?,context,
//   explicitSelectionIds,scheduleResult?}) -> Result<ChecklistProjection>
```

Projection phải kiểm `validateAllocationResult`, `allocation.snapshotId === allocation.shopping.snapshotId`, current catalog/date/input fingerprint và toàn bộ `consumers` là explicit `selectionId` hợp lệ. T08 `eligibleSelectionIds` lấy **chính selections người dùng đã chủ động thêm**, không lấy recommendations/chỉ lọc UI; whitelist chỉ là boundary của caller chứ không chứng minh quyền. Cùng một T06 result cung cấp perDish và shopping: iterate global `shopping.lines` một lần, không cộng lại perDish, không gọi lại `allocateMenu` hay lấy `remaining` làm tồn. T08 projection phải dùng đúng snapshot và consumer set; lệch identity/version => reject stale, không phục hồi checked tự động. Chưa có T08 code thì chỉ hiện exact known need và gắn buy/pack/surplus là chưa có, không tự làm tròn.

**Identity:** `ingredientId` đơn lẻ không chứng minh SKU bán; chỉ cho phép chuyển `ready` khi exact form/SKU/offer identity, unit, reviewed evidence theo gate được chứng thực. Canonical ingredient không có SKU, wrong form, nhiều offers cạnh tranh hoặc thiếu pack => `unresolved` (nhưng known shortage vẫn hiển thị). D1–D7 cho phép pack calculation **trong test synthetic**, không xác nhận hàng thật; real offers phải qua AGY+QA và approved trusted catalog tách biệt. Không gộp 2 IDs dù chung tên, alias, SKU hay `purchaseGroupId`; không tự chia shopping line T06 theo SKU không có trong source.

**Context:** edit/remove/add món, servings, review override, pantry/lot, date, catalog revision, pack offer hoặc scheduler đầu vào đều làm stale projection; invalidates checked-for-current-context, reallocate từ snapshot gốc khi đầu vào menu/kho thay đổi. Fingerprint xác định bởi canonical, validated input + version serialization (không chỉ hash trần, runtime snapshot ID hoặc filename); formal serialization/compare do persistence review chốt. `sessionRevision` là compare-and-set token hiện thời; save lại cùng nội dung cũng có thể tạo revision mới nên restore phải so **nội dung cùng explicit rebind consent**, không chỉ so số revision hoặc snapshotId.

## 4. UX, mua thực tế và nhập kho riêng

1. **Hai danh sách:** per-dish và global có `Tổng cần / Đã phân bổ / Thiếu đã biết / Tồn chưa rõ / Lượng thực thiếu cuối cùng / Mua theo gói / Dư do gói / Món sử dụng`. Known 200 g short không có pack => thấy 200 g thiếu, buy null, không gợi ý số gói. Unknown ngay cả khi gap bằng 0 => exactNeeded/buy null. Status truyền bằng chữ, không chỉ màu; mobile 360 px, bàn phím/focus và trang in giữ nguyên số/đơn vị/warnings/consumer IDs. Không bịa giá, shop, tồn bán, suất, yield, kcal hoặc quyền ảnh.
2. **Đồ uống:** đề xuất không tự thêm vào menu, giỏ hay checklist. Chỉ người dùng nhấn Add và xác nhận khẩu phần mới có `selectionId` trong explicit selections; T12 tính toàn menu lại từ original lots, T13 dựng plan mới. Cancel không tạo event, không trừ kho.
3. **Chọn 'Đã mua':** chỉ có thể đánh dấu `ready` khi người dùng xác nhận **đã thực sự mua đúng ingredient/form/SKU và số lượng thực nhận**; synthetic offer chỉ dành test, không hiển thị như offer real. `setChecked(true,actionId,expectedRevision,currentContext)` là intent đề xuất: một actionId ổn định cho một ý định/retry; double-click dùng cùng ID, đã checked thì no-op. UI pending disable; chỉ hiện thành công khi write được xác nhận; không tự tăng purchasedQuantity theo lần click. Hoàn tác dùng actionId mới và revision hiện hành, không ảnh hưởng kho; reset rõ confirmation.
4. **Nhập kho:** tick không sửa `InventoryLot`, không tự cho rằng món mua dùng được, không trừ stock của draft/nấu. Chỉ intent riêng `Xác nhận hàng đã nhận và nhập kho` thuộc UI/inventory owner có consent + amount **thực nhận**, unit tương thích, exact form/SKU, lot ID mới, expiry nếu biết, user-declared safetyStatus và session revision hợp lệ. T10 lưu original snapshot **mới** qua transaction thành công trước khi T12 reallocate; không lấy lượng plan/packCount thay lượng nhận. Chưa có API/owner cho receipt => chỉ thông tin, tuyệt đối không ghi kho.
5. **Lịch nấu:** T09 chưa merge => hiện `Chưa có lịch`. Khi engine accepted, chỉ `READY` đúng context mới có timeline với explicit timezone/start; `BLOCKED`/`INVALID`, unknown duration/stage, cycle/resource/safety hold => nêu lý do, không dựng giờ hoàn tất/0 phút/nhiệt độ. Checked shopping không cấp quyền bỏ qua gate an toàn.

## 5. Idempotence, persistence, reload/import và failure semantics — chờ ADR

T10 validator từ chối field ngoài ba trường SessionDraft và chưa có checklist API. **Không claim persistence** từ PR design. Nếu Maintainer chọn **A sidecar**, phải duyệt thiết kế cụ thể trước code: versioned feature-owned store; state, revision và idempotency keys trong **một transaction readwrite**; compare expected revision ngay bên trong transaction, retry cùng actionId chỉ một transition, hai tab conflict rõ; không dùng localStorage làm nguồn sự thật. Không được gán trạng thái `Đã lưu` hoặc `Đã mua` trước confirmed commit. In-memory không được hứa khôi phục sau reload.

**Hai store không atomic:** T10 session và T13 sidecar không có transaction chung qua API hiện hành. Mỗi entry lưu full validated context identity/catalog/date/offer/source/selection binding và revision; khi bất kỳ phần nào ghi lỗi hoặc không khớp thì `STALE/UNSAVED` và chặn final confirmation, tuyệt đối không tự gắn checked vào phiên mới. Recovery đọc lại hai store, hiển thị diff, cho người dùng chọn reconcile/undo/reset có xác nhận. Không dùng runtime snapshotId như khóa bền. Nếu điều này không chấp nhận được, chọn B bằng ADR + owner T10/migration và backup chính thức, không tự thay schema.

**Reload:** T10 `load(currentCatalogRevision)` trả lỗi hoặc `needsReevaluation` => STOP. Nếu hợp lệ, chọn lại ngày, tạo fresh runtime snapshot ID và gọi T06 trên original lots; sau khi T08/T09 merge mới project tương ứng. Sidecar (nếu sau này có) phải kiểm full context, identity, explicit binding và hỏi user khôi phục; mismatch/SKU/source/stale revision => giữ dữ liệu cũ nếu có thể để export nhưng hiển thị unresolved, không auto-check, trừ/cộng stock.

**Export:** `T10.exportJson()` chỉ phiên đã commit, không có unsaved input hay checklist. Nếu A được duyệt và sidecar có implementation thật: xuất tệp checklist thứ hai với version, context, bounded size, guarded object keys và explicit user action; cảnh báo **hai tệp không phải backup nguyên khối** và chỉ báo thành công khi thực sự xuất từng tệp. Chưa có sidecar => hiển thị checklist không có backup, không nói T10 export bảo toàn checked.

**Import:** T10 validate size/schema/catalog, `confirmReplace` rõ ràng + `expectedRevision` chính xác, lỗi thì không thay checklist. Sau khi import T10 thành công, reselect date và reallocate, checked trước đó không được chuyển tự động. Import sidecar riêng chỉ sau validation prototype-safe, phiên bản/byte limit/identity + exact inputs/date/offer và consent/rebind. Vì import T10 tạo revision mới, không so số revision cũ một cách máy móc; phải so canonical original contents và hỏi xác nhận. Nếu import T10 thành công nhưng sidecar thất bại => `PARTIAL_RESTORE/BLOCKED`, session đã import giữ nguyên nhưng tuyệt đối không công bố checklist đã phục hồi hoặc rollback T10 giả. Import/restore không tạo event mua/nhập kho. Quota/blocked/private mode/eviction => báo lỗi trung thực, không giả `saved`; browser thật do T14 kiểm tra.

**Rapid edits:** mọi save/checked command mang input generation/context; phiên bản cũ hoàn tất sau khi người dùng sửa mới không được báo toàn bộ bản mới đã lưu. Khi edit/remove, giữ history cũ ở trạng thái stale riêng để người dùng xử lý, không chuyển checked sang SKU/món khác; reset cần explicit confirmation. Không thể undo khi backup đã mất thì nói rõ.

## 6. Ma trận kiểm thử bắt buộc cho PR code riêng (CHƯA CHẠY)

| Case | Fixture/kịch bản | Kết quả yêu cầu |
|---|---|---|
| Q04/Q33 | Hai selection 800 + 400 g, original 1.000 g | Một T06 result: 1.200 required/1.000 assigned/200 short; exact v1 200, giữ hai consumers; projection hai lần không trừ đôi. |
| Q11 | 200 g short + reviewed **synthetic** pack 300 g đúng ID/form/SKU | v1 giữ 200, T08 derived buy 300/packCount 1/surplus 100; không tự checked/nhập kho. Fractional base unit => unresolved-precision. |
| Q07/Q08/Q18/Q34 | known zero/unknown, expired safe unknown, unsafe known | unknown final needed/buy null, known gap riêng; zero thiếu toàn bộ; lot unsafe/expired known không cấp phát. |
| Q10/identity | SKU/form thiếu/sai, same alias/group, unit không phù hợp, ambiguous offers | unresolved hoặc reject rõ, không gộp/substitution/check/receipt; consumer trace không mất. |
| Q30 | double click/retry cùng actionId, two-tab stale revision, undo/retry | Một transition mỗi intent; duplicate no-op; stale conflict; undo action riêng không tính mua hai lần. |
| Draft/receipt | edit/remove/tick/reload, nhập số lượng thực và xác nhận | Original lots chỉ đổi sau receipt + T10 commit; không từ draft/tick, reallocate một lần từ snapshot mới. |
| Q19–21/Q29 | reload, import T10, sidecar mismatch/partial, quota/fail, catalog revision conflict | Chặn restore/confirmation sai, backup đúng phạm vi, saved badge chỉ sau commit; import không overwrite im lặng. |
| Q31/Q32 | gợi ý đồ uống → cancel hoặc explicit Add | Cancel không đổi; Add tạo selection mới và reallocate mọi món không vượt tồn. |
| T09/Q15–17 | cycle, thiếu stage/passive/active, một chảo, unknown handling | Không giả 0 phút/optimal/safety, `BLOCKED/INVALID` hiển thị không timeline; chỉ READY đúng context. |
| Q23/Q24/Q28 | offline/no cache, 360 px, keyboard, print, không ảnh/giá | Honest fallback, không mất đơn vị/warnings/consumers, không bịa media/price. Real-browser QA T14 báo PASS/FAIL/NOT_RUN. |

Sau **tất cả gate**: branch/PR mới chỉ `src/features/checklist/` và `tests/features/checklist/`, TDD RED có bằng chứng rồi GREEN, `npm ci`, `npm audit --audit-level=moderate`, typecheck, lint, `npm test -- --run`, build, exact-head CI và review; T14 browser thực tách biệt. Docs-only PR #54 không có feature tests hoặc quyền QA/real SKU.

## 7. Quyết định, blocker và ownership

1. **Maintainer:** review PR #54 đúng HEAD và chốt persistence **A sidecar vs B ADR T10**, identity/fingerprint/restore policy, thời điểm được hiển thị checked, cross-store recovery; Owner duyệt nếu migration/change UX lớn. Không coi #41 synthetic acceptance là quyết định về persistence T13.
2. **Dev-T08:** engine chỉ mở sau #41 accepted synthetic, code PR riêng cần review/merge rồi T13 đọc actual exported API; real offer/trust catalog vẫn chờ AGY+QA. Không tự nâng reviewer/source metadata thành chứng cứ.
3. **Dev-T09/T12:** Maintainer chốt #44 API và #42 design, sau đó PR code được review/merge. Phân owner một lần cho `App.tsx`/router/manifest/hook/receipt UI, không để T13 chiếm của T11/T12. Nếu shared contract đổi, Maintainer ADR và Owner quyết khi phá tương thích.
4. **T13 code gate:** chỉ khi T08/T09/T12 code merged + Maintainer accepts T13 design/persistence/owner map; code task giới hạn `src/features/checklist/` + `tests/features/checklist/`, không chỉnh `src/domain/*`, `src/repositories/session.ts`, `src/pages/`, schemas/content/AGY/QA/board hoặc CI. Không self-merge, payment, merchant API, deploy, public release.

**Rollback:** docs #54 nếu chưa merge thì đóng PR; sau merge muốn rút tài liệu cần PR revert reviewed. Runtime chưa đổi. **Handoff:** `T13 | review design / blocked code | Dev-T13-Integration | PR #54 / branch docs/T13-checklist-integration-design | một tài liệu | no local tests for docs | blocker persistence ADR + T08/T09/T12 code + shared owner | next Maintainer review`. 

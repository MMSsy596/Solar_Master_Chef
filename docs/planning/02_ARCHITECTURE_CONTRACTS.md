# 02 — ARCHITECTURE & DATA CONTRACTS (đề xuất, freeze trước lập trình)

## A. Phương án
**Chọn A — static-first:** Vite + React + TypeScript; nguồn nội dung trong `content/` dạng JSON; build-time validate và tạo manifest/index; runtime trình duyệt tải catalog theo nhu cầu, engine TS thuần; phiên người dùng ở IndexedDB; Cloudflare Pages deploy từ nhánh main. Không gọi AI hay Google Drive API từ client.

Phương án B: Drive làm runtime store: không chọn vì phải có xác thực/quota, quyền và xung đột ghi; tốt hơn giữ Drive cho ảnh/tài liệu NGUỒN hoặc export riêng tư được cấp phép. Phương án C: backend ngay từ đầu: đáng cân nhắc nếu tính năng **nhóm mua đồng thời** là điều kiện phát hành đầu tiên; hiện người dùng muốn MVP công khai không login nên hoãn, nhưng đặt interface adapter từ đầu.

## B. Sơ đồ logic
`content/*.json` -> validation, index build -> `public/catalog/` -> `CatalogRepository`
`InventoryRepository` (IndexedDB) -> `RecommendationEngine` -> `MenuDraft`
`MenuDraft + InventorySnapshot` -> `AllocationEngine` -> `ConfirmedMenu` -> `ShoppingAggregator` -> `CookingScheduler`
`ConfirmedMenu` -> `SessionRepository` (IndexedDB/export)
Phase 2: thay `SessionRepository` / `InventoryRepository` bằng remote adapters; server là nguồn đúng của thay đổi nhóm, người dùng được phân quyền.

Đơn vị runtime tách độc lập, không nhúng phép tính vào component React. Không dùng localStorage làm nguồn dữ liệu phiên quan trọng; không dùng JSON trên CDN để ghi tiến độ nhóm.

## C. Cây thư mục đề xuất (đầu ra sau khi Codex tạo repo)
```text
cooking-wiki/
  README.md
  AGENTS.md
  package.json
  package-lock.json
  tsconfig.json
  vite.config.ts
  index.html
  content/
    ingredients/*.json
    recipes/*.json
    substitutions.json
    sources.json
  schemas/
    ingredient.schema.json
    recipe.schema.json
    catalog.schema.json
  scripts/
    validate-content.ts
    build-catalog.ts
  src/
    domain/types.ts
    domain/units.ts
    domain/scale.ts
    domain/recommend.ts
    domain/allocate.ts
    domain/shopping.ts
    domain/schedule.ts
    domain/nutrition.ts
    repositories/catalog.ts
    repositories/session.ts
    pages/{Home,Recipe,Menu,Shopping,Cooking}.tsx
    components/
  tests/domain/
  tests/e2e/
  docs/
    context.md
    architecture.md
    source-register.md
    task-board.md
    decisions.md
  .github/workflows/ci.yml
```
Agent không tự thêm framework, cloud database, AI SDK hay dependency tính toán khi chưa có ADR phê duyệt. Chốt phiên bản Node LTS phù hợp và lockfile ở task đầu; tránh hardcode phiên bản chưa kiểm chứng trên máy triển khai.

## D. Định nghĩa dữ liệu (schema đầu tiên)
`ingredient`:
```json
{
  "schemaVersion": 1,
  "id": "pork-shoulder",
  "nameVi": "thịt nạc vai heo",
  "aliases": ["nạc vai lợn"],
  "category": "meat",
  "defaultUnit": "g",
  "allowedUnits": ["g", "kg"],
  "allergenTags": [],
  "purchaseGroupId": "pork-shoulder",
  "edibleYield": {"value": 1, "verified": false},
  "nutritionRef": null,
  "storageHints": [],
  "sourceIds": []
}
```
`edibleYield` chưa xác minh thì hệ thống không tự chuyển từ thịt nguyên con/sản phẩm có xương sang phần ăn được. Ingredient `id` không đổi khi đổi tên; tên gần giống **không đủ** để cho phép thay thế.

`recipe` — bộ khung; dữ liệu minh họa chưa kiểm duyệt, không được phát hành như công thức thực:
```json
{
  "schemaVersion": 1,
  "id": "fixture-pork-stir-fry",
  "titleVi": "Món xào mẫu cho kiểm thử",
  "status": "fixture",
  "sourceIds": [],
  "mealTypes": ["lunch", "dinner"],
  "baseServings": 4,
  "minServings": 2,
  "maxServings": 6,
  "prepMinutes": 15,
  "cookMinutes": 12,
  "requiredEquipment": ["pan", "stove"],
  "ingredients": [
    {"ingredientId": "pork-shoulder", "quantity": {"value": 800, "unit": "g"}, "role": "main", "required": true, "scaling": "linear"},
    {"ingredientId": "salt", "quantity": {"value": 4, "unit": "g"}, "role": "seasoning", "required": true, "scaling": "review"}
  ],
  "steps": [
    {"id": "wash-produce", "titleVi": "Chuẩn bị rau (nếu có)", "dependsOn": [], "activeMinutes": 3, "equipment": []},
    {"id": "cook", "titleVi": "Nấu theo hướng dẫn đã xác minh", "dependsOn": ["wash-produce"], "activeMinutes": 12, "equipment": ["pan", "stove"]}
  ],
  "nutrition": {"status": "unknown"},
  "reviewedBy": null,
  "reviewedAt": null
}
```
Validation: không phát hành `status != verified`; verified bắt buộc có ít nhất 1 nguồn, định lượng/đơn vị chuẩn và hướng dẫn thực tế đủ chi tiết, reviewer, kiểm tra an toàn. Không copy trực tiếp fixture này thành món thật.

## E. Giao diện hàm đề xuất cho Codex
```ts
type Quantity = { value: number; unit: 'g' | 'kg' | 'ml' | 'l' | 'piece' };
type StockQuantity = { kind: 'known'; quantity: Quantity } | { kind: 'unknown' };
type StockLot = { id: string; ingredientId: string; stock: StockQuantity; form: string; expiryDate?: string };
type RecipeSelection = { recipeId: string; servings: number; overrides?: Record<string, Quantity> };
type AllocationStatus = 'sufficient' | 'shortage' | 'unknown';
type AllocationResult = {
  perDish: Array<{ selectionId: string; lines: Array<{ ingredientId: string; required: Quantity; assigned: Quantity | null; shortage: Quantity | null; status: AllocationStatus }> }>;
  shopping: Array<{ ingredientId: string; shortage: Quantity; consumers: string[] }>;
  remaining: StockLot[];
  warnings: string[];
};
function recommend(catalog: Catalog, pantry: StockLot[], filters: Filters): Recommendation[];
function scaleRecipe(recipe: Recipe, target: { servings?: number; ingredientOverride?: { ingredientId: string; quantity: Quantity } }): ScaleResult;
function allocateMenu(catalog: Catalog, selections: RecipeSelection[], pantry: StockLot[]): AllocationResult;
function aggregateShopping(allocation: AllocationResult, catalog: Catalog): ShoppingList;
function scheduleCooking(selections: RecipeSelection[], catalog: Catalog, equipment: string[]): CookingPlan;
```
Các type `Catalog`, `Filters`, `Recommendation`, `Recipe`, `ScaleResult`, `ShoppingList`, `CookingPlan` cần được định nghĩa và duyệt trong **PR contract**, trước khi triển khai từng engine. Các chữ ký trong tài liệu là contract ý định, không phải code đã chạy. `selectionId` phải là id riêng cho lần thêm vào menu (cùng recipe có thể xuất hiện hai lần). Trong Phase 2 thêm `revision` để chống ghi đè cạnh tranh.

## F. Quy tắc lượng, bất biến dữ liệu và làm tròn
- Normalize khối lượng về gram, thể tích về ml; `piece` KHÔNG được quy đổi sang gram nếu chưa có hệ số cho đúng loại và cỡ. Không suy ra kg từ ml khi không có density hợp lệ.
- Tồn kho lô `known` không âm; `unknown` giữ trạng thái chưa xác định; phân bổ ổn định theo thứ tự menu/ưu tiên người dùng. Các lô hết hạn hoặc không an toàn không dùng tự động.
- `required`, `assigned`, `shortage`, `remaining` tính ở base unit và không âm. Trong trạng thái known: `shortage = max(0, required - assigned)`; `assigned` không vượt số lượng khả dụng. Đảm bảo tổng assigned của mọi món không vượt tồn kho cùng lô.
- Mỗi lần sửa menu: tính lại trên **snapshot kho gốc** và selections hiện tại; chỉ ghi trừ kho sau hành động `confirm/cooked` được định nghĩa rõ. Đặt giữ tạm cho draft là dữ liệu dẫn xuất, không trừ tồn vật lý; tránh double-deduct khi refresh.
- 1.000g tồn, món cần 800g: dư 200g. Override cần 1.000g => factor 1,25 so với 800g; chỉ tự áp dụng cho thành phần `linear` nếu factor nằm trong dải hợp lệ; `review` yêu cầu xác nhận định lượng đã kiểm duyệt. Override 1.200g mà kho 1.000g => thiếu 200g, không thể mặc định hợp lệ chỉ vì có thể mua thêm.
- Với nhiều món cùng cần thịt: nếu 800g + 400g từ 1.000g, shortage tổng là 200g. Danh sách theo món thể hiện phân bổ cụ thể và line có thiếu; danh sách tổng hiển thị đúng 200g cần mua.
- Lượng mua theo gói 300g hoặc 500g: `purchaseQuantity = ceil(shortage / packSize)*packSize`, giữ hai trường `needed` và `buy`, không thay thế âm thầm lượng cần bằng lượng gói.
- Thời gian sơ chế và nấu thường không scale tỷ lệ 1:1; nguồn món cần `scalingNotes`, capacity và số mẻ. Nếu thiếu, đưa cảnh báo `timeEstimateUncertain`, không tự cộng thời gian số học không kiểm chứng.
- Kcal = tổng `grams_edible * kcal_per_100g / 100` theo từng nguyên liệu và dạng chế biến đã đối chiếu; nếu thiếu dữ liệu đáng kể => unknown/partial và không gắn nhãn low-calorie một cách quyết đoán; quy định ngưỡng kcal là preference người dùng, không gắn nhãn điều trị sức khỏe.

## G. Recommendation: rule-based trước AI
Loại hard-filter: dị ứng/hạn chế đã khai, thiết bị bắt buộc không có, thời gian vượt ngưỡng nếu người dùng chọn strict, món chưa verified. Rank giải thích bằng: nguyên liệu đủ định lượng, số nguyên liệu thiếu, số gram cần mua, thời gian, độ phù hợp bữa, mức phù hợp khẩu phần. Với unknown stock ghi `needs-confirmation`. Thiếu nguyên liệu không đồng nghĩa bỏ món: chế độ `only-on-hand`, `allow-shopping`, `suggest-substitutions`. Không cho công thức thiếu dữ liệu nutrition vượt qua hard filter kcal khi người dùng đòi kcal chính xác: gắn `unknown`, yêu cầu quyết định hiển thị hay loại.

## H. Chuẩn bị nấu
Mỗi step có `dependsOn`, `equipment`, `activeMinutes`, `passiveMinutes`, `foodSafetyNotes`, `ingredientsUsed`. Topological sort để xác định thứ tự; xử lý cycle là lỗi nội dung từ CI, không cho lên production. Resource scheduling chỉ song song nếu không xung đột một dụng cụ, một đầu bếp và điều kiện ướp/làm lạnh; MVP có thể hiển thị thứ tự an toàn tuần tự và gợi ý chuẩn bị song song ở mức thận trọng, không cần giải bài toán tối ưu tổng thời gian ngay.

## I. Contract dành cho nhóm ở Phase 2
Entity: `Group`, `Membership`, `Menu`, `ShoppingItem`, `PurchaseAssignment`, `ActivityEvent`. ShoppingItem có quantityNeeded, quantityPurchased, quantityRemaining, assigneeId tùy chọn, status: open/claimed/partially_purchased/purchased/cancelled, `revision`. Claim phải kiểm tra quyền và revision server-side, xung đột trả HTTP 409, client reload và cho xử lý; item chỉ `purchased` khi lượng mua đã được xác nhận đủ, không suy ra từ nút nhận việc. Người mua một danh sách có thể `claim batch` nhưng server xác nhận từng item và báo những item đã bị người khác nhận; thông báo nhóm theo event sau commit, không dựa chỉ trên push ephemeral. Mọi thao tác quan trọng có idempotency key để tránh mua trùng do retry.

## J. SEO, bảo mật và giới hạn
- Recipe public pages cần URL bền vững; thêm JSON-LD Recipe theo dữ liệu thực, sitemap và meta; không giả ảnh hoặc đánh giá. Google hướng dẫn kiểm tra dữ liệu có cấu trúc Recipe trước khi phát hành.
- Không đưa token GitHub, Drive, USDA key hay thông tin cá nhân vào frontend. Không scrape và lưu nguyên văn bài hướng dẫn/ảnh thiếu phép sử dụng.
- Asset ảnh tối ưu và có nguồn/quyền; nếu chưa có phép, placeholder tự tạo và attribution phù hợp.
- Validation chống XSS khi render ghi chú, giới hạn kích thước import JSON, schema version và migration hoặc từ chối hợp lý, chống prototype pollution khi parse/import; JSON nguồn Git có code review.
- Ranh giới MVP: không có đánh giá cộng đồng, mua hàng live, realtime nhiều thiết bị hay login. Cần backend để làm đúng các tính năng này.

## K. Drink suggestions / shopping display extension
`DrinkSuggestion = { recipeId: string; reasonCodes: string[]; optional: true }`; bộ gợi ý chỉ trả recipe đồ uống verified, không giả lợi ích dinh dưỡng. Nếu người dùng chấp nhận, đưa đồ uống vào `RecipeSelection` và chạy lại allocation toàn menu từ snapshot gốc. Không thêm nguyên liệu đồ uống vào shopping trước khi xác nhận.

Shopping UI cần hiển thị rõ `requiredTotal` (tổng nhu cầu), `assignedFromStock` (đã phân bổ từ kho), `shortage` (cần bổ sung), `unknownStock` (chưa xác định), `purchaseQuantity` (lượng mua làm tròn quy cách), `consumers` (món sử dụng). Nếu tồn kho unknown, `shortage` chỉ được là lượng thiếu đã xác nhận từ known stock với cảnh báo chưa thể kết luận lượng phải mua cuối cùng; không đánh đồng con số ấy với số lượng cần mua chắc chắn. API design T02 phải chuẩn hóa schema này trước khi T08 bắt đầu.

# Thiết kế Kiến trúc: Trusted Publication Manifest & SEO Boundary

- **Mã tài liệu:** `DESIGN-PUB-001` / `ADR-PUB-MANIFEST`
- **Issue liên quan:** #62 (Trusted publication manifest and SEO design)
- **Tác vụ:** AGY-MVP-CODE-02
- **Chế độ:** DESIGN ONLY — không triển khai code runtime/loader trong PR này
- **Tác giả:** AGY (Data & Content Lead)
- **Trạng thái:** `REVIEW` (Chờ Maintainer & Project Owner phê duyệt)
- **Baseline tham chiếu:** `main@a692156bfcf38037203e00453d5e2053116dee67`
- **Tài liệu nền tảng:** [`AGENTS.md`](../../AGENTS.md), [`docs/decisions.md`](../decisions.md), [`01_PROJECT_CONTEXT.md`](../planning/01_PROJECT_CONTEXT.md), [`02_ARCHITECTURE_CONTRACTS.md`](../planning/02_ARCHITECTURE_CONTRACTS.md), [`03_DATA_PLAYBOOK.md`](../planning/03_DATA_PLAYBOOK.md).

---

## 1. Bối cảnh và Mục tiêu (Context & Intent)

Theo quy chế [`AGENTS.md`](../../AGENTS.md) và nguyên tắc hệ thống, Cooking Wiki (**Solar Master Chef**) là một ứng dụng web tĩnh công khai, phục vụ người dùng Việt Nam với cam kết cao nhất về tính trung thực, an toàn thực phẩm và pháp lý bản quyền.

Hiện tại, codebase ở trạng thái fail-closed an toàn:
- `content/recipes/` và `content/sources.json` chưa có công thức nào được cấp phép phát hành ra công chúng (`allRecipes: Recipe[] = []`).
- 30 hồ sơ nghiên cứu ở `docs/research/` đều đang ở trạng thái `QA HOLD` hoặc `needs_review`/`dossier_ready`.
- Kiểm tra đóng gói tĩnh (`scripts/assert-public-dist.mjs`) kiểm tra nghiêm ngặt không để lọt bất kỳ synthetic fixture hay HOLD sentinel nào vào `dist/`.

Mục tiêu của thiết kế này là xác lập một **hợp đồng xuất bản có thẩm quyền (Trusted Publication Manifest)** độc lập với nội dung công thức thô. Hợp đồng này là chốt chặn duy nhất quyết định một công thức nấu ăn có được chiếu ra danh mục công khai (`public catalog projection`), hiển thị trên Wiki, đưa vào công cụ gợi ý (recommendation), tạo schema SEO (JSON-LD), hay lập chỉ mục tìm kiếm hay không.

---

## 2. Ranh giới Tin cậy Bắt buộc (Authoritative Trust Boundary)

### 2.1. Bảy yếu tố KHÔNG tự động cấp quyền phát hành công khai
Thiết kế khẳng định một nguyên tắc bất biến: **Không có bất kỳ điều kiện đơn lẻ nào dưới đây được coi là đủ thẩm quyền để đưa công thức vào catalog công khai:**

1. **`Recipe.status = 'verified'` trong file JSON**: Giá trị chuỗi này trong nội dung có thể do agent hoặc tác giả tự đặt, không đại diện cho phê duyệt phát hành độc lập.
2. **Kiểm tra Schema PASS (`npm run validate:content`)**: Việc một file JSON tuân thủ cú pháp `recipe.schema.json` v1 chỉ chứng minh tính hợp lệ về cấu trúc dữ liệu, hoàn toàn không chứng minh nguồn gốc, tính an toàn hay bản quyền.
3. **CI xanh (`green CI`)**: CI xanh chứng minh code vượt qua unit tests và linter; CI không thể thay thế quyết định pháp lý và kiểm định nghiệp vụ.
4. **Sự hiện diện của URL nguồn (`source URLs`)**: Có đường dẫn nguồn không đồng nghĩa với việc đã đối chiếu sai lệch, thẩm định an toàn nhiệt độ/thời gian, hay được phép sao chép/tái sử dụng nội dung.
5. **Allowlist ID do phía gọi (caller) tự cung cấp**: Một danh sách `['dish-01', 'dish-02']` do UI hay client query string truyền vào không có giá trị cấp phép nếu không có hồ sơ chứng thực.
6. **Trạng thái nghiên cứu trong hồ sơ (`dossier status: researched/reviewed`)**: Các tài liệu `docs/research/batch-*.md` hay `p4-batch-01-content-dossier.md` chỉ là nhật ký nghiên cứu và đối soát kỹ thuật, không phải quyết định phát hành.
7. **Sự chuẩn hóa của AGY (`AGY normalization`)**: Việc AGY chuẩn hóa đơn vị gram/ml, làm sạch tên nguyên liệu, hay lập bảng đối soát là điều kiện cần, nhưng không phải điều kiện đủ.

### 2.2. Chín điều kiện ràng buộc bắt buộc (Authoritative Binding)
Một công thức nấu ăn **chỉ và chỉ khi** đủ điều kiện chiếu ra public catalog khi có một bản ghi xuất bản có thẩm quyền (`PublicationEntry`) liên kết chặt chẽ toàn bộ 9 yếu tố sau:

1. **Exact `recipeId`**: Định danh công thức duy nhất, bất biến trong toàn bộ hệ thống.
2. **Exact content identity / digest / revision**: Mã băm nội dung xác định của công thức tại thời điểm được duyệt (nếu công thức bị sửa dù 1 ký tự, digest sẽ lệch và lập tức bị chặn).
3. **Exact source variant(s)**: Danh sách định danh biến thể nguồn cụ thể đã được kiểm chứng đối soát, không chấp nhận nguồn chung chung.
4. **Independent QA reviewer identity + decision + date/evidence**: Danh tính kiểm định viên độc lập (không phải tác giả biên tập), ngày kiểm định, đường dẫn chứng cứ kiểm tra, và quyết định rõ ràng là `approved`.
5. **Rights status for recipe text / editorial material**: Trạng thái bản quyền của phần văn bản hướng dẫn/biên tập (xác nhận diễn đạt độc lập, không sao chép nguyên văn vi phạm bản quyền).
6. **Separate image/media rights status**: Trạng thái bản quyền hình ảnh riêng biệt (được cấp phép rõ ràng hoặc xác nhận không dùng ảnh).
7. **Safety & quantity review evidence**: Bằng chứng thẩm định an toàn thực phẩm (nhiệt độ tâm, sơ chế sống/chín, nguy cơ dị ứng) và định lượng thực tế theo đúng chính sách ADR-009 và ADR-010.
8. **Project Owner publication sign-off**: Phê duyệt xuất bản rõ ràng của Chủ dự án (định danh người duyệt, ngày duyệt, tham chiếu quyết định).
9. **Non-revoked status**: Bản ghi không ở trạng thái bị thu hồi (`revoked: false`).

---

## 3. Mô hình Manifest Xuất bản (Manifest Model Specification)

### 3.1. Hợp đồng dữ liệu `PublicationManifest` (Schema v1)

Tạo file schema mới `schemas/publication-manifest.schema.json` (tách biệt và **không làm thay đổi schema đóng băng `recipe.schema.json` v1**).

Khung dữ liệu TypeScript đề xuất:

```ts
export type RightsDecision = 'approved' | 'link-only' | 'rejected';
export type MediaRightsDecision = 'approved' | 'none' | 'rejected';

export interface PublicationEntry {
  /** Phiên bản cấu trúc bản ghi manifest */
  manifestVersion: 1;

  /** Định danh duy nhất của recipe */
  recipeId: string;

  /**
   * Mã băm nội dung xác định (64-bit FNV-1a hex hoặc SHA-256)
   * Tính trên toàn bộ nội dung trọng yếu của Recipe JSON và các Source ID ràng buộc.
   */
  recipeContentDigest: string;

  /** Danh sách biến thể nguồn đã thẩm định đối soát */
  sourceVariantIds: string[];

  /** Hồ sơ thẩm định chất lượng & an toàn độc lập */
  qa: {
    reviewer: string;
    reviewedAt: string; // ISO 8601 UTC
    evidenceRefs: string[]; // Link tới file/issue/PR chứng cứ thực tế
    decision: 'approved';
    safetyCheck: {
      temperatureVerified: boolean;
      allergenClearanceVerified: boolean;
      servingProtocolCompliant: boolean; // Tuân thủ ADR-010
      measurementPolicyCompliant: boolean; // Tuân thủ ADR-009
    };
  };

  /** Bản quyền nội dung văn bản và hình ảnh */
  rights: {
    recipeText: 'approved'; // Chỉ chấp nhận 'approved' cho public web
    images: 'approved' | 'none'; // 'none' nếu chưa có ảnh bản quyền
    license: string; // Tên giấy phép (e.g. 'CC-BY-4.0', 'Proprietary Editorial')
    attributionNotice?: string;
    evidenceRefs: string[];
  };

  /** Quyết định phê duyệt xuất bản của Chủ dự án */
  ownerApproval: {
    approvedBy: string;
    approvedAt: string; // ISO 8601 UTC
    evidenceRef: string; // Tham chiếu issue comment / commit phê duyệt
  };

  /** Cờ thu hồi xuất bản tức thì */
  revoked: boolean;
  revokedAt?: string;
  revocationReason?: string;
}

export interface TrustedPublicationManifest {
  schemaVersion: 1;
  manifestId: string;
  publishedAt: string;
  approvedCount: number;
  entries: PublicationEntry[];
}
```

### 3.2. Thuật toán Băm và Biên giới Đầu vào (`recipeContentDigest`)

1. **Thuật toán băm**:
   - Sử dụng giải thuật xác định, không phụ thuộc môi trường: Chuẩn hóa canonical serialization + **Genuine 64-bit FNV-1a** (tiền tố `recipe-rev-<16hex>`) hoặc chuẩn mật mã **SHA-256** (tiền tố `sha256:<64hex>`).
   - Đề xuất: Chuẩn hóa dùng `recipe-rev-<16hex>` đồng bộ với cơ chế fingerprint nội dung của hệ thống đánh giá cá nhân (`src/features/ratings/revision.ts`).

2. **Phạm vi tính toán băm (Digest Input Boundary)**:
   - Digest phải bao phủ:
     - Toàn bộ nội dung recipe chuẩn hóa: `id`, `titleVi`, `status`, `baseServings`, `minServings`, `maxServings`, `prepMinutes`, `cookMinutes`.
     - Danh sách thiết bị và loại bữa đã sắp xếp thứ tự: `mealTypes.sort()`, `requiredEquipment.sort()`.
     - Thứ tự tuần tự nguyên liệu: `ingredientId`, `amount`, `unit`, `isOptional`, `purposeVi`.
     - Thứ tự tuần tự các bước nấu: `stepIndex`, `activeMinutes`, `passiveMinutes`, `instructionVi`, `ingredientIdsUsed.sort()`.
     - Dữ liệu nguồn liên kết: Mảng đã sắp xếp `sourceIds.sort()`.
     - Bằng chứng thẩm định: `safetyReview`, `scalingNotes`.
   - **Bảo đảm**: Bất kỳ thay đổi nào trong file JSON của recipe hoặc thay đổi nguồn liên kết đều làm sai lệch digest, kích hoạt chế độ tự động loại bỏ.

### 3.3. Các Quy tắc Xử lý Tình huống Biên (Edge Cases & Invariants)

| Tình huống | Hành vi hệ thống | Nguyên tắc |
|---|---|---|
| **Duplicate `recipeId`** trong manifest | **FAIL BUILD / PARSE ERROR**. Từ chối toàn bộ manifest, báo lỗi cấu hình nghiêm trọng. | Fail-closed tuyệt đối. Không tự ý chọn bản ghi đầu hay cuối. |
| **Missing hoặc Mismatched Digest** | **EXCLUDE & FAIL BUILD**. Recipe bị loại bỏ ngay lập tức khỏi catalog công khai; quy trình CI build dừng và báo lỗi sai lệch digest. | Chống giả mạo hoặc sửa lén nội dung sau khi đã ký duyệt. |
| **Revoked Entry (`revoked: true`)** | **EXCLUDE IMMEDIATELY**. Loại bỏ công thức khỏi public catalog, không build vào dist, trả về 404 trên web. | Thu hồi khẩn cấp khi phát hiện lỗi an toàn thực phẩm hoặc tranh chấp bản quyền. |
| **Quyền tác giả dạng Link-only** | **EXCLUDE khỏi công bố chi tiết**. Nếu nguồn chỉ cho phép dẫn link mà không cho phép hiển thị lại công thức, không tạo public recipe. | Không phát hành nội dung vi phạm bản quyền văn bản. |
| **Thiếu quyền hình ảnh (`images: 'none'`)** | **APPROVE WITH PLACEHOLDER**. Công thức vẫn được chiếu công khai nếu `recipeText` đạt, nhưng UI hiển thị typography/placeholder, **tuyệt đối không tải ảnh từ nguồn ngoài**. | Cho phép phát hành công thức chất lượng cao khi chưa có ảnh chụp độc quyền. |
| **Manifest rỗng (`0 approved entries`)** | **SAFE EMPTY STATE**. Catalog công khai có 0 recipe. Trang Wiki hiển thị trạng thái rỗng trung thực ("Chưa có công thức nào được cấp phép phát hành"). Không crash, không fallback sang fixtures. | Thể hiện đúng năng lực thực tế của sản phẩm. |
| **Unknown evidence / reviewer trống** | **FAIL VALIDATION**. Bất kỳ trường bằng chứng nào chưa rõ (`unknown`, null, rỗng) đều khiến bản ghi bị loại. | Không cho phép bypass qua dữ liệu thiếu. |

---

## 4. Đường ống Chiếu Công khai Xác định (Public Projection Pipeline)

Quá trình chiếu dữ liệu từ kho nội dung thô ra bản phát hành công khai diễn ra tại thời điểm **Build-time** và được kiểm tra tính toàn vẹn tại **Runtime**:

```mermaid
flowchart TD
    RawRecipes["content/recipes/*.json (Kho công thức thô)"]
    Manifest["content/publication-manifest.json (Trusted Manifest)"]
    Evidence["docs/qa/ & docs/research/ (Chứng cứ QA/Rights/Owner)"]

    RawRecipes --> Validator["Catalog Projection Engine (scripts/build-catalog.ts)"]
    Manifest --> Validator
    Evidence --> Validator

    subgraph Eligibility Gate ["Cổng Thẩm Định Nghiêm Ngặt"]
        V1{"recipeId khớp?"}
        V2{"Digest khớp 100%?"}
        V3{"QA Approved & Non-revoked?"}
        V4{"Owner Signed off?"}
        V5{"Rights: Text Approved?"}
    end

    Validator --> V1 --> V2 --> V3 --> V4 --> V5

    V5 -- "HỢP LỆ" --> PublicCatalog["dist/catalog/ & src/data/defaultCatalog.ts"]
    V5 -- "KHÔNG ĐẠT / HOLD / DRAFT" --> Excluded["LOẠI BỎ (Excluded / Logged)"]

    PublicCatalog --> Wiki["Wiki Món Ăn (/tu-dien)"]
    PublicCatalog --> Recommend["Gợi Ý Thực Đơn (/goi-y)"]
    PublicCatalog --> SEO["JSON-LD Schema & Sitemap"]
```

### 4.1. Bất biến chiếu công khai (Projection Invariants)
1. **Zero Unapproved Leaks**: Chỉ các recipe có trong manifest và vượt qua toàn bộ 9 điều kiện mới được import vào `defaultCatalogBundle`.
2. **Fixture Isolation**: Mọi synthetic fixture (như `fixture-egg-tomato`, `fixture-pork-stir-fry`) chỉ tồn tại trong `tests/fixtures/`, tuyệt đối không bao giờ được cấu hình vào manifest.
3. **Deterministic Re-projection**: Cùng một commit mã nguồn + cùng một manifest phải tạo ra đúng byte-for-byte danh mục công khai.

---

## 5. Thiết kế Chống Rò rỉ Gói Phát hành (Release-Bundle Leakage Prevention)

Để đảm bảo các công thức chưa duyệt không bị vô tình bundle vào client-side JavaScript hoặc static assets, quy trình kiểm soát rò rỉ mở rộng nguyên lý của `scripts/assert-public-dist.mjs`:

### 5.1. Bề mặt kiểm soát (Scanned Artifact Surfaces)
Bộ kiểm toán sau build (`assert-public-dist`) phải quét toàn bộ các file được sinh ra trong thư mục `dist/`:
- **HTML files**: `dist/index.html`, các trang static rendered (nếu có).
- **JavaScript chunks**: Tất cả bundle `.js` trong `dist/assets/`.
- **CSS files**: Tránh lọt văn bản qua CSS `content: "..."`.
- **JSON files**: Bất kỳ file catalog hoặc dữ liệu JSON tĩnh nào xuất sang `dist/`.
- **Sourcemaps**: Các file `.map` (nếu có bật sourcemap trong build).
- **Sitemap & SEO artifacts**: `sitemap.xml`, `robots.txt`.

### 5.2. Các kịch bản kiểm thử rò rỉ bắt buộc (Mandatory Leakage Tests)
1. **HOLD Recipe Sentinel Test**: Khi có recipe ở trạng thái HOLD/draft trong thư mục `content/recipes/`, nội dung và tiêu đề của nó không được xuất hiện trong `dist/`.
2. **Synthetic Fixture ID Test**: Các ID kiểm thử (`fixture-dish`, `fixture-rice-mung-soup`, v.v.) không được phép có mặt trong `dist/`.
3. **Revoked Recipe Test**: Một recipe có trong `content/` nhưng bị đánh dấu `revoked: true` trong manifest phải hoàn toàn vắng mặt trong `dist/`.
4. **Digest Mismatch Build Failure Test**: Nếu sửa đổi bất kỳ byte nào của file recipe đã duyệt mà không cập nhật digest có chữ ký Owner, lệnh build phải lập tức thoát với exit code khác 0.
5. **Unlicensed Media Test**: Các URL ảnh không có trong danh sách `rights.images: 'approved'` không được xuất hiện trong thẻ `<img>` hay metadata.
6. **Private Rating / Notes Test**: Các trường đánh giá cá nhân của người dùng không bao giờ được đưa vào mã nguồn tĩnh hay static bundle.

---

## 6. Thiết kế SEO và JSON-LD (SEO & Rich Results Specification)

Chỉ hỗ trợ SEO cơ bản cho các trang công thức công khai đã được cấp phép trong manifest:

### 6.1. Thẻ Meta & Canonical URL
- **Title**: `<title>${recipe.titleVi} — Cooking Wiki</title>`
- **Meta Description**: Tóm tắt trung thực, cấu trúc từ dữ liệu thực: `"${recipe.titleVi}: công thức chuẩn cho ${recipe.baseServings} người, thời gian nấu ${recipe.cookMinutes} phút. Hướng dẫn chi tiết từng bước trên Cooking Wiki."` (Không dùng các từ ngữ phóng đại: "ngon nhất", "chuẩn vị mẹ nấu", "siêu bổ dưỡng").
- **Canonical Link**: `<link rel="canonical" href="https://solarmasterchef.pages.dev/tu-dien/${recipe.id}" />`
- **Robots Tag**:
  - Trang hợp lệ: `<meta name="robots" content="index, follow" />`
  - Trang không tồn tại / 404 / chưa duyệt: `<meta name="robots" content="noindex, nofollow" />`

### 6.2. Cấu trúc Schema.org Recipe JSON-LD
Chỉ gắn script `application/ld+json` khi recipe nằm trong danh mục công khai:

```json
{
  "@context": "https://schema.org",
  "@type": "Recipe",
  "name": "Tên món ăn tiếng Việt",
  "recipeYield": "4 suất",
  "prepTime": "PT15M",
  "cookTime": "PT30M",
  "totalTime": "PT45M",
  "recipeIngredient": [
    "500 g thịt ba chỉ",
    "15 ml nước mắm"
  ],
  "recipeInstructions": [
    {
      "@type": "HowToStep",
      "text": "Sơ chế thịt ba chỉ và thái miếng vuông 3cm."
    }
  ]
}
```

### 6.3. Giới hạn Nghiêm ngặt về Dữ liệu Schema (Anti-Hallucination & Anti-Leakage)
1. **CẤM `aggregateRating` & `review`**: Tuyệt đối không gắn trường đánh giá cộng đồng hay lấy số sao từ đánh giá cá nhân (personal ratings của Issue #61) để đưa vào JSON-LD. Local ratings là dữ liệu riêng tư, không phải đánh giá công cộng.
2. **CẤM bịa đặt Nutrition**: Nếu `recipe.nutrition` là `unknown` hoặc null, không đưa trường `nutrition` vào JSON-LD.
3. **CẤM bịa đặt Tác giả / Ngày tháng**: Chỉ ghi ngày cập nhật từ `publishedAt` trong manifest và tác giả biên tập được định danh trong hồ sơ.
4. **Xử lý 404**: Nếu người dùng truy cập một URL `/tu-dien/:id` với `:id` không có trong manifest đã duyệt, router hiển thị `NotFoundPage`, **không render thẻ JSON-LD**, và trả về thông báo trung thực.

---

## 7. Giả định Lưu trữ & Định tuyến Deep-link (Hosting & Deep-Link Assumptions)

1. **Hành vi Static Host Rewrite (Cloudflare Pages)**:
   - Ứng dụng là SPA (Single Page Application). Khi người dùng tải lại trang trực tiếp tại `/tu-dien/:id` hoặc `/mua-sam?share=...`, máy chủ tĩnh phải rewrite mọi request về `index.html` (HTTP 200) thay vì trả về lỗi 404 của web server.
   - Cơ chế này được Cloudflare Pages hỗ trợ tự động qua file `public/_routes.json` hoặc default SPA fallback.
2. **Khác biệt giữa Vite Dev/Preview và Production**:
   - Trong môi trường phát triển (`npm run dev`), Vite dev server tự động phục vụ fallback HTML.
   - Trong môi trường sản xuất thực tế, việc định tuyến phụ thuộc vào cấu hình của host. Hiện tại, bản Cloudflare Pages preview đang gặp lỗi build từ trước, cần được xử lý riêng trong phạm vi tác vụ **T14 / Deploy Configuration**, không được can thiệp trong PR tài liệu thiết kế này.
3. **Nguyên tắc chi phí và an toàn**:
   - Không phát sinh chi phí, không cấu hình bí mật (secrets), không đổi tên miền hay công bố sản phẩm ngoài phạm vi cho phép.

---

## 8. Cổng Nghiệm thu Kỹ thuật & Kế hoạch Thực thi (Code Gate Definition)

### 8.1. Điều kiện tiên quyết trước khi bắt đầu code loader/runtime (Prerequisites)
Việc lập trình module loader, build catalog và runtime SEO bị **CHẶN (BLOCKED)** cho đến khi:
1. Tài liệu thiết kế `docs/design/trusted-publication-manifest.md` này được Maintainer và Project Owner xem xét và phê duyệt.
2. Phân công phân quyền rõ ràng: Ai là chủ sở hữu (file owner) của `schemas/publication-manifest.schema.json`, `scripts/build-catalog.ts`, và `src/router/seo.ts`.
3. Có ít nhất **01 công thức nấu ăn thực tế** hoàn tất toàn bộ chu trình thẩm định (QA evidence + Rights clear + Owner sign-off).
4. Định dạng lưu trữ bằng chứng kiểm định (`evidenceRefs`) được thống nhất trên GitHub.
5. Vấn đề build/preview Cloudflare của T14 được giải quyết hoặc cô lập để có thể kiểm thử deep-link thật trên môi trường staging.

### 8.2. Ma trận Kiểm thử RED → GREEN khi triển khai
Khi giai đoạn lập trình bắt đầu, các test cases sau phải được viết dưới dạng RED test trước khi viết code logic:

| Mã Test | Mô tả kịch bản kiểm thử | Kết quả kỳ vọng |
|---|---|---|
| `TEST-PUB-01` | Manifest chứa `recipeId` không tồn tại trong `content/recipes/` | Build fail / Lỗi xác thực manifest |
| `TEST-PUB-02` | File recipe bị sửa đổi (digest không khớp với `recipeContentDigest`) | Loại khỏi catalog / Build fail |
| `TEST-PUB-03` | Manifest thiếu chữ ký duyệt của Owner (`ownerApproval` null/invalid) | Bị từ chối xuất bản |
| `TEST-PUB-04` | Manifest thiếu bằng chứng QA (`qa.evidenceRefs` rỗng hoặc unverified) | Bị từ chối xuất bản |
| `TEST-PUB-05` | Manifest chứa 2 bản ghi có cùng `recipeId` | Lập tức báo lỗi duplicate entry |
| `TEST-PUB-06` | Recipe có `revoked: true` trong manifest | Không xuất hiện trong public catalog & bundle |
| `TEST-PUB-07` | Recipe có `rights.recipeText: 'link-only'` | Không tạo trang chi tiết công thức |
| `TEST-PUB-08` | Recipe có `rights.images: 'none'` | Hiển thị view không ảnh, không tải ảnh ngoài |
| `TEST-PUB-09` | Manifest có 0 recipe hợp lệ | Public catalog rỗng, trang hiển thị empty state an toàn |
| `TEST-PUB-10` | Quét bundle `dist/`: tìm thấy fixture hoặc HOLD recipe | Kiểm toán rò rỉ dist thất bại (exit code 1) |
| `TEST-PUB-11` | Kiểm tra JSON-LD của công thức chưa duyệt hoặc recipe 404 | Không có thẻ `<script type="application/ld+json">` |
| `TEST-PUB-12` | Kiểm tra JSON-LD không chứa `aggregateRating` hay personal notes | Xác minh không rò rỉ dữ liệu đánh giá cá nhân |
| `TEST-PUB-13` | Deep-link reload tại `/tu-dien/:id` hợp lệ và không hợp lệ | Điều hướng đúng chi tiết hoặc NotFoundPage an toàn |

---

## 9. Phạm vi Ngoài Mục tiêu (Explicit Non-Goals)

Để bảo đảm tính nguyên vẹn của dự án và tuân thủ quy chế, tác vụ này nghiêm cấm:
- Không viết nội dung công thức nấu ăn mới hay sửa đổi các file trong `content/`.
- Không tự ý gắn trạng thái `verified` hay `published` cho bất kỳ món nào.
- Không thay đổi schema đã đóng băng `schemas/recipe.schema.json` v1.
- Không chỉnh sửa code router (`src/router/*`) hay component ứng dụng (`src/App.tsx`).
- Không sửa đổi logic session T10 (`src/repositories/session.ts`) hay hệ thống rating (`src/features/ratings/*`).
- Không sửa đổi cấu hình gói phụ thuộc (`package.json`, `package-lock.json`), CI workflow hay cấu hình Cloudflare Pages.
- Không tự ý đóng Issue #62 (Issue sẽ do Project Owner/Maintainer đóng khi toàn bộ chu trình hoàn tất).
- Không tuyên bố hoàn thành MVP khi chưa có công thức nào được kiểm duyệt và xuất bản thực tế.

---

## 10. Kết luận & Khuyến nghị (Next Actions)

Tài liệu này xác lập nền tảng kiến trúc chặt chẽ cho việc bảo vệ uy tín dữ liệu của Cooking Wiki. Đề xuất Maintainer và Project Owner xem xét tài liệu, phê duyệt các nguyên tắc ranh giới tin cậy (Trust Boundary) và ma trận kiểm thử để làm căn cứ triển khai kỹ thuật khi có công thức đủ điều kiện đầu tiên.

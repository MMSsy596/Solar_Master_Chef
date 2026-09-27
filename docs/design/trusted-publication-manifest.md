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
6. **Trạng thái nghiên cứu trong hồ sơ và tài liệu thô (`raw docs/research / docs/qa`)**: Các tài liệu `docs/research/batch-*.md`, `docs/qa/`, hay `p4-batch-01-content-dossier.md` chỉ là nhật ký nghiên cứu, đối soát kỹ thuật và ngữ cảnh kiểm định của con người, tuyệt đối **không phải thẩm quyền phát hành của máy móc (not machine publication authority)**. Thẩm quyền máy móc duy nhất là Publication Manifest đã được kiểm thực.
7. **Sự chuẩn hóa của AGY (`AGY normalization`)**: Việc AGY chuẩn hóa đơn vị gram/ml, làm sạch tên nguyên liệu, hay lập bảng đối soát là điều kiện cần, nhưng không phải điều kiện đủ.

### 2.2. Chín điều kiện ràng buộc bắt buộc (Authoritative Binding)
Một công thức nấu ăn **chỉ và chỉ khi** đủ điều kiện chiếu ra public catalog khi có một bản ghi xuất bản có thẩm quyền (`PublicationEntry`) liên kết chặt chẽ toàn bộ 9 yếu tố sau:

1. **Exact `recipeId`**: Định danh công thức duy nhất, bất biến trong toàn bộ hệ thống.
2. **Exact content identity / digest / revision**: Mã băm nội dung xác định của công thức tại thời điểm được duyệt (`sha256-canonical-json-v1:<64hex>`).
3. **Exact source variant(s)**: Danh sách định danh biến thể nguồn cụ thể đã được kiểm chứng đối soát, không chấp nhận nguồn chung chung.
4. **Independent QA reviewer identity + decision + date/evidence**: Danh tính kiểm định viên độc lập (không phải tác giả biên tập), ngày kiểm định, tham chiếu bằng chứng kiểm tra, và quyết định rõ ràng là `approved`. Bằng chứng thẩm định bắt buộc phải liên kết (`bind`) chính xác bộ ba: `recipeId`, `recipeContentDigest`, cùng quyết định biến thể nguồn (`sourceVariantIds`) và bản quyền liên quan. Một phê duyệt QA chung chung không chỉ rõ mã băm và ID bị coi là vô hiệu.
5. **Rights status for recipe text / editorial material**: Trạng thái bản quyền của phần văn bản hướng dẫn/biên tập (xác nhận diễn đạt độc lập, không sao chép nguyên văn vi phạm bản quyền).
6. **Separate image/media rights status**: Trạng thái bản quyền hình ảnh riêng biệt (được cấp phép rõ ràng hoặc xác nhận không dùng ảnh).
7. **Safety & quantity review evidence**: Bằng chứng thẩm định an toàn thực phẩm (nhiệt độ tâm, sơ chế sống/chín, nguy cơ dị ứng) và định lượng thực tế theo đúng chính sách ADR-009 và ADR-010.
8. **Project Owner publication sign-off**: Phê duyệt xuất bản rõ ràng của Chủ dự án (định danh người duyệt, ngày duyệt, tham chiếu quyết định). Tương tự QA, phê duyệt của Owner bắt buộc phải liên kết (`bind`) chính xác `recipeId` và `recipeContentDigest` cụ thể cùng quyết định bản quyền được duyệt.
9. **Non-revoked status**: Bản ghi không ở trạng thái bị thu hồi (`revoked: false`).

### 2.3. Tách bạch Hai Cổng Thẩm Quyền: Máy kiểm tra (CI) và Con người kiểm chứng (Governance)
Các chuỗi văn bản như `qa.reviewer: "tester-01"` hay `ownerApproval.approvedBy: "owner"` chỉ là **khai báo siêu dữ liệu (metadata declarations)**, không phải là bằng chứng tự xác thực. Vì vậy, hệ thống bắt buộc chia thành hai cổng kiểm tra độc lập:

1. **Cổng Máy kiểm tra (Machine-verifiable CI Gate)**:
   - CI kiểm tra cú pháp schema manifest, tính đầy đủ của các trường bắt buộc.
   - CI kiểm tra `recipeId` thực sự tồn tại trong `content/recipes/`.
   - CI tái tính toán SHA-256 trên nội dung JSON chuẩn hóa và yêu cầu **tính bằng tuyệt đối (`exact SHA-256 equality`)**.
   - CI chặn trùng lặp ID, từ chối entry có cờ `revoked: true`, kiểm tra cú pháp định danh `evidenceRefs`.
   - CI kiểm tra chống rò rỉ dist bundle (`assert-public-dist`).
2. **Cổng Thẩm quyền Con người (Governance Review Gate)**:
   - Maintainer và Project Owner rà soát PR kiểm chứng bằng chứng tham chiếu GitHub thực sự tồn tại và bất biến.
   - Kiểm chứng kiểm định viên QA thực sự là người độc lập, **không phải tác giả biên tập** của món ăn đó.
   - Kiểm chứng quyết định trong bằng chứng QA thực sự là `approved`.
   - Kiểm chứng bằng chứng phê duyệt của Owner thực sự do chính Project Owner ban hành.
   - Kiểm chứng bằng chứng pháp lý thực chất hỗ trợ quyền văn bản diễn đạt độc lập và quyền ảnh.
   - Mọi chỉnh sửa manifest đều phải qua quy trình GitHub PR review tiêu chuẩn; **không một agent nào có thể tự cấp phép xuất bản chỉ bằng cách điền tên Owner/QA vào file JSON**.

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
   * Mã băm nội dung xác định SHA-256 (bắt buộc)
   * Định dạng chuẩn hóa: sha256-canonical-json-v1:<64hex>
   */
  recipeContentDigest: string;

  /** Danh sách biến thể nguồn đã thẩm định đối soát */
  sourceVariantIds: string[];

  /** Hồ sơ thẩm định chất lượng & an toàn độc lập */
  qa: {
    reviewer: string;
    reviewedAt: string; // ISO 8601 UTC
    evidenceRefs: string[]; // Tham chiếu định danh GitHub cố định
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
    evidenceRefs: string[]; // Tham chiếu định danh GitHub cố định
  };

  /** Quyết định phê duyệt xuất bản của Chủ dự án */
  ownerApproval: {
    approvedBy: string;
    approvedAt: string; // ISO 8601 UTC
    evidenceRef: string; // Tham chiếu định danh GitHub cố định
  };

  /** Cờ thu hồi xuất bản cho lần build tiếp theo */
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

### 3.2. Chuẩn Băm Xuất Bản: SHA-256 & Chuẩn hóa Recipe v1 Toàn Vẹn

1. **Quyết định thuật toán băm**:
   - Thuật toán băm công bố có thẩm quyền **CHỈ sử dụng SHA-256**.
   - Định dạng duy nhất: `sha256-canonical-json-v1:<64hex>` (với `<64hex>` là chuỗi 64 ký tự hex chữ thường).
   - **Phân định mục đích tin cậy**:
     - Mã fingerprint `recipe-rev-*` trong `src/features/ratings/revision.ts` chỉ phục vụ mục đích heuristic phát hiện công thức cũ/mới trong phiên người dùng cá nhân tại trình duyệt.
     - `recipeContentDigest` (`sha256-canonical-json-v1:...`) là chốt chặn an ninh phát hành có thẩm quyền, đòi hỏi tính bất biến và chuẩn mực cao.
     - CI không cần đưa ra khẳng định mật mã trừu tượng ("mọi thay đổi 1 ký tự tạo digest khác"), mà thực thi quy trình xác định: **CI tính toán lại canonical UTF-8 bytes của file recipe và đòi hỏi sự trùng khớp SHA-256 tuyệt đối (`exact SHA-256 equality`)**.
     - Khi lập trình, triển khai sử dụng thư viện tiêu chuẩn `node:crypto` của Node.js, không thêm dependency ngoài.

2. **Quy trình chuẩn hóa đầu vào băm (Canonical Input Pipeline: `canonical-json-v1`)**:
   Đầu vào tính băm phải phản ánh chính xác cấu trúc schema đã đóng băng của **Recipe v1** (không dùng các trường không có trong schema như `amount`, `isOptional`, `purposeVi`, `stepIndex`, `ingredientIdsUsed`):
   - **Bước 1 — Validate cấu trúc**: Recipe JSON được kiểm tra hợp lệ đầy đủ với `recipe.schema.json` v1 (`validateRecipe`).
   - **Bước 2 — Sắp xếp thuộc tính (Key Sorting)**: Mọi object ở tất cả các cấp lồng nhau được sắp xếp khóa theo thứ tự từ điển ASCII tăng dần.
   - **Bước 3 — Quy tắc mảng (Array Ordering)**:
     - Mảng có tính thứ tự nghiệp vụ tuần tự được bảo toàn nguyên vẹn thứ tự khai báo: `ingredients` (danh sách nguyên liệu với `ingredientId`, `quantity: { value, unit }`, `role`, `required`, `scaling`), `steps` (danh sách bước nấu với `id`, `titleVi`, `instructionVi`, `dependsOn`, `activeMinutes`, `passiveMinutes`, `equipment`, `foodSafetyNotes`, `ingredientsUsed`).
     - Mảng có tính tập hợp (set-like arrays) được chuẩn hóa sắp xếp tăng dần theo từ điển để tránh sai lệch do trật tự vô hại: `mealTypes.sort()`, `requiredEquipment.sort()`, `sourceIds.sort()`, và trong từng step: `step.dependsOn.sort()`, `step.equipment.sort()`, `step.foodSafetyNotes.sort()`, `step.ingredientsUsed.sort()`.
     - Các trường `schemaVersion`, `id`, `titleVi`, `status`, `baseServings`, `minServings`, `maxServings`, `prepMinutes`, `cookMinutes`, `nutrition`, `safetyReview`, `scalingNotes` được đưa vào đầy đủ.
   - **Bước 4 — Mã hóa UTF-8**: Đối tượng sau chuẩn hóa được chuyển sang chuỗi JSON và encode thành chuỗi byte UTF-8.
   - **Bước 5 — Tính SHA-256**: Tính toán mã băm SHA-256 trên chuỗi byte UTF-8 và định dạng chuỗi kết quả: `sha256-canonical-json-v1:<64hex>`.
   - Lưu ý: `sourceIds` đã được ràng buộc trực tiếp vì nằm trong Recipe object. `sourceVariantIds` trong `PublicationEntry` ràng buộc riêng rẽ các biến thể nguồn bên ngoài đã qua QA thẩm định.
   - Phiên bản chuẩn hóa được cố định là `canonical-json-v1`. Mọi thay đổi về thuật toán hoặc cách chuẩn hóa trong tương lai đều đòi hỏi migration manifest và phê duyệt lại.

3. **Ma trận Phân biệt Biến đổi Ngữ nghĩa và Biến đổi Định dạng/Trật tự Tập hợp**:
   Quy trình tính digest cần phân định rõ ràng giữa các biến đổi vô hại về định dạng và các biến đổi ngữ nghĩa cốt lõi:
   - **Trường hợp giữ nguyên mã băm (`same digest`)**:
     - Hoán đổi thứ tự các khóa object ở bất kỳ cấp lồng nhau nào (`key ordering`).
     - Thay đổi khoảng trắng, thụt đầu dòng, ký tự xuống dòng (`whitespace / formatting-only`).
     - Hoán đổi thứ tự phần tử trong các mảng tập hợp (`set-like arrays`): `mealTypes`, `requiredEquipment`, `sourceIds`, và trong từng step: `step.dependsOn`, `step.equipment`, `step.foodSafetyNotes`, `step.ingredientsUsed`.
   - **Trường hợp bắt buộc thay đổi mã băm (`changed digest`)**:
     - Hoán đổi thứ tự các nguyên liệu trong mảng `ingredients` (mảng tuần tự mang ngữ nghĩa công thức).
     - Hoán đổi thứ tự các bước trong mảng `steps` (mảng tuần tự quy trình chế biến).
     - Thay đổi bất kỳ trường định lượng nào: `quantity.value`, `quantity.unit`.
     - Thay đổi thuộc tính nguyên liệu: `role`, `required`, `scaling`.
     - Thay đổi văn bản hướng dẫn hay tiêu đề: `titleVi`, `step.titleVi`, `step.instructionVi`.
     - Thay đổi thời gian hoặc khẩu phần: `baseServings`, `minServings`, `maxServings`, `prepMinutes`, `cookMinutes`, `activeMinutes`, `passiveMinutes`.
     - Thêm hoặc bớt định danh nguồn trong `sourceIds`.

### 3.3. Hợp Đồng Định Danh Tham Chiếu Bằng Chứng (Evidence-Ref Contract)
Mọi trường `evidenceRefs` và `evidenceRef` trong manifest phải tuân thủ cú pháp định danh GitHub ổn định, cụ thể:
- Tham chiếu comment thảo luận issue: `github:issue-comment:<org>/<repo>#<issue-number>:<comment-id>`  
  *(Ví dụ: `github:issue-comment:MMSsy596/Solar_Master_Chef#12:5842710641`)*
- Tham chiếu kết quả review PR: `github:pr-review:<org>/<repo>#<pr-number>:<review-id>`  
  *(Ví dụ: `github:pr-review:MMSsy596/Solar_Master_Chef#75:123456789`)*
- Tham chiếu commit thẩm định cố định: `github:commit:<full-sha-40-hex>`  
  *(Ví dụ: `github:commit:3189f0a4de05bab6f0181ae6f6c373ef15d14cb2`)*

Không sử dụng từ ngữ "chữ ký mật mã" (cryptographic signature) khi dự án chưa thiết lập hạ tầng khóa ký số (GPG/Sigstore).

### 3.4. Các Quy tắc Xử lý Tình huống Biên (Edge Cases & Invariants)

| Tình huống | Hành vi hệ thống | Nguyên tắc |
|---|---|---|
| **Duplicate `recipeId`** trong manifest | **FAIL BUILD / PARSE ERROR**. Từ chối toàn bộ manifest, báo lỗi cấu hình nghiêm trọng. | Fail-closed tuyệt đối. Không tự ý chọn bản ghi đầu hay cuối. |
| **Missing hoặc Mismatched Digest** | **EXCLUDE & FAIL BUILD**. Recipe bị loại bỏ ngay lập tức khỏi catalog công khai; quy trình CI build dừng và báo lỗi sai lệch digest. | Chống giả mạo hoặc sửa lén nội dung sau khi đã ký duyệt. |
| **Revoked Entry (`revoked: true`)** | **EXCLUDE FROM NEXT BUILD**. Recipe bị loại bỏ khỏi danh mục trong lần build/chiếu kế tiếp. Công chúng chỉ hết thấy khi bản build mới deploy thành công. | Ngữ nghĩa trang tĩnh trung thực. Cần có quy trình emergency rebuild/deploy cho rủi ro khẩn cấp. |
| **Quyền tác giả dạng Link-only** | **EXCLUDE khỏi công bố chi tiết**. Nếu nguồn chỉ cho phép dẫn link mà không cho phép hiển thị lại công thức, không tạo public recipe. | Không phát hành nội dung vi phạm bản quyền văn bản. |
| **Thiếu quyền hình ảnh (`images: 'none'`)** | **APPROVE WITH PLACEHOLDER**. Công thức vẫn được chiếu công khai nếu `recipeText` đạt, nhưng UI hiển thị typography/placeholder, **tuyệt đối không tải ảnh từ nguồn ngoài**. | Cho phép phát hành công thức chất lượng cao khi chưa có ảnh chụp độc quyền. |
| **Manifest rỗng (`0 approved entries`)** | **SAFE EMPTY STATE**. Catalog công khai có 0 recipe. Trang Wiki hiển thị trạng thái rỗng trung thực ("Chưa có công thức nào được cấp phép phát hành"). Không crash, không fallback sang fixtures. | Thể hiện đúng năng lực thực tế của sản phẩm. |
| **Unknown evidence / reviewer trống** | **FAIL VALIDATION**. Bất kỳ trường bằng chứng nào chưa rõ (`unknown`, null, rỗng) đều khiến bản ghi bị loại. | Không cho phép bypass qua dữ liệu thiếu. |

---

## 4. Đường ống Chiếu Công khai Xác định (Public Projection Pipeline)

Quá trình chiếu dữ liệu từ kho nội dung thô ra bản phát hành công khai diễn ra tại thời điểm **Build-time** và tạo ra artifact độc lập cho client:

```mermaid
flowchart TD
    RawRecipes["content/recipes/*.json (Kho công thức thô - Build Input)"]
    Manifest["content/publication-manifest.json (Trusted Manifest - Build Input)"]
    Evidence["docs/qa/ & docs/research/ (Chứng cứ GitHub - Build Input)"]

    RawRecipes --> Validator["Catalog Projection Engine (scripts/build-catalog.ts)"]
    Manifest --> Validator
    Evidence --> Validator

    subgraph Eligibility Gate ["Cổng Thẩm Định Nghiêm Ngặt"]
        V1{"recipeId khớp?"}
        V2{"Digest SHA-256 khớp tuyệt đối?"}
        V3{"QA Approved & Non-revoked?"}
        V4{"Owner Signed off?"}
        V5{"Rights: Text Approved?"}
    end

    Validator --> V1 --> V2 --> V3 --> V4 --> V5

    V5 -- "HỢP LỆ" --> GeneratedArtifact["src/data/generated/publicCatalog.generated.ts (Generated Module)"]
    V5 -- "KHÔNG ĐẠT / HOLD / DRAFT" --> Excluded["LOẠI BỎ (Excluded / Logged)"]

    GeneratedArtifact --> RuntimeClient["Production Client Bundle (Vite Dist)"]
    RuntimeClient --> Wiki["Wiki Món Ăn (/tu-dien)"]
    RuntimeClient --> Recommend["Gợi Ý Thực Đơn (/goi-y)"]
    RuntimeClient --> SEO["JSON-LD Schema & Sitemap"]
```

### 4.1. Tách Biệt Rõ Ràng Giữa Nguồn Sinh Tự Động và Nguồn Bảo Trì Thủ Công
1. **Không ghi đè file nguồn do người bảo trì**: Quá trình build **tuyệt đối không được sửa đổi hay ghi đè file `src/data/defaultCatalog.ts`**.
2. **Artifact chiếu công khai được sinh riêng**: Quá trình chiếu sinh ra một module độc lập (ví dụ `src/data/generated/publicCatalog.generated.ts` hoặc tệp dữ liệu được bundle riêng). File `defaultCatalog.ts` chỉ đóng vai trò import module này để phục vụ ứng dụng.
3. **Cô lập dữ liệu thô khỏi bundle trình duyệt**:
   - Các file công thức thô đang ở trạng thái `QA HOLD` trong `content/recipes/`, hồ sơ manifest governance, và tài liệu trong `docs/` là **đầu vào của build (build inputs)**, tuyệt đối **không bao giờ được import vào client bundle**.
   - Trình duyệt runtime không cần tiếp cận các bằng chứng thô để quyết định phát hành; toàn bộ ranh giới tin cậy được giải quyết và chốt tại build-time.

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
3. **Revoked Recipe Test**: Một recipe có trong `content/` nhưng bị đánh dấu `revoked: true` trong manifest phải hoàn toàn vắng mặt trong `dist/` ở bản build mới.
4. **Digest Mismatch Build Failure Test**: Nếu sửa đổi bất kỳ byte nào của file recipe đã duyệt mà không cập nhật digest có chữ ký Owner, lệnh build phải lập tức thoát với exit code khác 0.
5. **Unlicensed Media Test**: Các URL ảnh không có trong danh sách `rights.images: 'approved'` không được xuất hiện trong thẻ `<img>` hay metadata.
6. **Private Rating / Notes Test**: Các trường đánh giá cá nhân của người dùng không bao giờ được đưa vào mã nguồn tĩnh hay static bundle.

---

## 6. Thiết kế SEO và JSON-LD (SEO & Rich Results Specification)

Chỉ hỗ trợ SEO cơ bản cho các trang công thức công khai đã được cấp phép trong manifest:

### 6.1. Thẻ Meta & Cấu hình `siteOrigin`
- **Quy chuẩn `siteOrigin` do Project Owner phê duyệt**:
  - Không hardcode domain unapproved (như `https://solarmasterchef.pages.dev`).
  - Toàn bộ canonical URL và sitemap URL được khởi tạo từ biến cấu hình phát hành duy nhất `siteOrigin` do Project Owner quyết định (ví dụ truyền qua biến môi trường `VITE_SITE_ORIGIN` khi release).
  - Yêu cầu: Bắt buộc là HTTPS origin không rỗng ở môi trường production; không fallback sang domain tự suy diễn.
  - **Tách biệt preview và production**: URL môi trường preview (Cloudflare PR preview) tuyệt đối không được trở thành canonical URL production.
  - Việc đổi hoặc chốt domain là thẩm quyền của Owner; PR #76 không thực hiện đổi domain hay sửa đổi deploy.
- **Title**: `<title>${recipe.titleVi} — Cooking Wiki</title>`
- **Meta Description**: Sử dụng câu văn trung tính, xuất phát từ bằng chứng thực tế, không dùng từ ngữ marketing phóng đại:  
  `"${recipe.titleVi}: hướng dẫn định lượng cho ${recipe.baseServings} người, thời gian nấu ${recipe.cookMinutes} phút. Biên tập trên Cooking Wiki theo nguồn kiểm duyệt."`
- **Canonical Link**: `<link rel="canonical" href="${siteOrigin}/tu-dien/${recipe.id}" />`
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
5. **Sitemap.xml**: Chỉ bao gồm các đường dẫn của các trang tĩnh cốt lõi và các công thức có trong manifest đã được chiếu công khai.

---

## 7. Giả định Lưu trữ & Định tuyến Deep-link (Hosting & Deep-Link Assumptions)

1. **Hành vi Điều phối Static Host (SPA Routing)**:
   - Chế độ hosting và cấu hình routing chính xác phải do tác vụ **T14 / Deploy Configuration** kiểm chứng và xác nhận.
   - Trên Cloudflare Pages tiêu chuẩn, hành vi SPA fallback (chuyển các request không tìm thấy file tĩnh về `index.html`) được máy chủ cung cấp tự động khi không có file `404.html` ở thư mục gốc.
   - File `_routes.json` là cơ chế điều phối việc gọi Cloudflare Pages Functions, **không phải là cấu hình SPA fallback thông thường**.
   - Trường hợp ứng dụng được triển khai qua Workers Static Assets, hành vi SPA được cấu hình qua quy tắc asset routing của Worker (ví dụ: `assets.not_found_handling = "single-page-application"`).
2. **Khác biệt giữa Vite Dev/Preview và Production**:
   - Trong môi trường phát triển (`npm run dev`), Vite dev server tự động phục vụ fallback HTML.
   - Khả năng reload deep-link (tại `/tu-dien/:id` hoặc `/mua-sam?share=...`) phải được kiểm chứng trên chính môi trường mục tiêu đã triển khai (actual deployed target).
3. **Tách biệt Phạm vi**:
   - Vấn đề build/preview Cloudflare hiện tại đang gặp lỗi thuộc phạm vi T14, cần xử lý độc lập. PR #76 không can thiệp hay sửa đổi cấu hình hạ tầng hosting.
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

### 8.2. Ma trận Kiểm thử Phân Loại Theo Loại Hình Kiểm Chứng (Proof Type)
Khi giai đoạn lập trình bắt đầu, các kịch bản kiểm thử được tách biệt rõ giữa cổng tự động hóa và cổng con người:

#### Nhóm 1: Automated CI Tests (Máy kiểm tra tự động trên CI)
Các bài test này chạy tự động trong luồng CI để bảo đảm tính toán học và cấu trúc dữ liệu:

| Mã Test | Mô tả kịch bản kiểm thử | Kết quả kỳ vọng |
|---|---|---|
| `TEST-CI-01` | Manifest chứa `recipeId` không tồn tại trong `content/recipes/` | Build fail / Lỗi xác thực manifest |
| `TEST-CI-02A` | Hoán đổi thứ tự key object hoặc thay đổi khoảng trắng vô hại trong file recipe | Cùng SHA-256 digest (`same digest`) |
| `TEST-CI-02B` | Hoán đổi thứ tự trong mảng tập hợp (`mealTypes`, `sourceIds`, `equipment`, `dependsOn`) | Cùng SHA-256 digest (`same digest`) |
| `TEST-CI-02C` | Hoán đổi thứ tự `ingredients` hoặc `steps` (mảng tuần tự có ngữ nghĩa) | Khác SHA-256 digest (`changed digest`) |
| `TEST-CI-02D` | Sửa đổi nội dung định lượng, hướng dẫn, thời gian (`quantity`, `instructionVi`, v.v.) | Khác SHA-256 digest, build fail nếu digest không khớp |
| `TEST-CI-03` | Manifest chứa 2 bản ghi có cùng `recipeId` | Lập tức báo lỗi duplicate entry |
| `TEST-CI-04` | Cú pháp `evidenceRefs` sai định dạng chuẩn (không đúng định dạng `github:...`) | Báo lỗi schema validation |
| `TEST-CI-05` | Mảng `evidenceRefs` bị để trống | Báo lỗi schema validation |
| `TEST-CI-06` | Recipe có `revoked: true` trong manifest | Không xuất hiện trong public catalog artifact của bản build mới |
| `TEST-CI-07` | Recipe có `rights.recipeText: 'link-only'` | Không tạo trang chi tiết công thức |
| `TEST-CI-08` | Recipe có `rights.images: 'none'` | Hiển thị view không ảnh, không tải ảnh ngoài |
| `TEST-CI-09` | Manifest có 0 recipe hợp lệ | Public catalog rỗng, trang hiển thị empty state an toàn |
| `TEST-CI-10` | Quét bundle `dist/`: tìm thấy fixture hoặc HOLD recipe sentinel | Kiểm toán rò rỉ dist thất bại (exit code 1) |
| `TEST-CI-11` | Kiểm tra JSON-LD của công thức chưa duyệt hoặc recipe 404 | Không có thẻ `<script type="application/ld+json">` |
| `TEST-CI-12` | Kiểm tra JSON-LD không chứa `aggregateRating` hay personal notes | Xác minh không rò rỉ dữ liệu đánh giá cá nhân |
| `TEST-CI-13` | Xác minh tính xác định (determinism) của artifact được sinh | Cùng input tạo ra đúng byte-for-byte output |

#### Nhóm 2: Governance & Release Checks (Quy trình thẩm quyền & Con người kiểm chứng)
Các điểm này đòi hỏi con người có thẩm quyền kiểm tra và phê duyệt trong quá trình review PR, CI không thể tự phán quyết:

| Mã Kiểm Chứng | Nội dung kiểm chứng thẩm quyền | Người thực hiện |
|---|---|---|
| `GOV-CHECK-01` | Kiểm định viên QA (`qa.reviewer`) là người có thẩm quyền độc lập, không phải là tác giả biên tập món ăn đó. | Maintainer / Project Owner |
| `GOV-CHECK-02` | Tham chiếu bằng chứng QA (`qa.evidenceRefs`) thực sự tồn tại trên GitHub và nội dung quyết định thực sự là `approved`. | Maintainer |
| `GOV-CHECK-03` | Tham chiếu phê duyệt của Owner (`ownerApproval.evidenceRef`) thực sự do chính Project Owner phát ngôn/ban hành. | Project Owner |
| `GOV-CHECK-04` | Bằng chứng bản quyền (`rights.evidenceRefs`) thực chất chứng minh diễn đạt độc lập hợp pháp, không sao chép nguyên văn. | Project Owner / Pháp lý |
| `GOV-CHECK-05` | Nguồn gốc `siteOrigin` production là giá trị chính thức được Project Owner chấp thuận. | Project Owner |
| `GOV-CHECK-06` | Kiểm tra tải lại deep-link trên môi trường staging/production thật xác nhận đúng commit SHA được phát hành. | Maintainer / QA (T14) |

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

Tài liệu này xác lập nền tảng kiến trúc chặt chẽ cho việc bảo vệ uy tín dữ liệu của Cooking Wiki. Đề xuất Maintainer và Project Owner xem xét tài liệu, phê duyệt các nguyên tắc ranh giới tin cậy (Trust Boundary) và ma trận kiểm thử phân loại hai nhóm để làm căn cứ triển khai kỹ thuật khi có công thức đủ điều kiện đầu tiên.

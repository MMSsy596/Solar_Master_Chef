# Báo cáo đối soát tính toàn vẹn và ranh giới xuất bản (Completeness & Safety Reconciliation)

**Dự án:** Solar Master Chef  
**Cơ sở đối chiếu:** [AGENTS.md](../../AGENTS.md), [docs/decisions.md](../decisions.md), [WIKI_SEED_METADATA_SAFETY_R1_20261011.md](../governance/WIKI_SEED_METADATA_SAFETY_R1_20261011.md)

## 1. Trạng thái cổng xuất bản và an toàn dữ liệu (Fail-Closed Boundaries)

- **Cổng xuất bản công khai (`content/publication-manifest.json`) vẫn ĐÓNG (`approvedCount = 0`):** Chế độ public chỉ hiển thị dữ liệu được chiếu qua `scripts/build-public-catalog.ts`. Khi `approvedCount = 0`, danh mục công khai (`defaultCatalogBundle.recipes`) giữ trạng thái **safe-empty (0 công thức)**.
- **Dữ liệu `seedCatalog.ts` và cờ `VITE_ENABLE_QA_FIXTURES` KHÔNG phải đường vòng (workaround) cho sản phẩm public:** Các bản ghi trong `src/data/seedCatalog.ts` hoàn toàn mang trạng thái `draft`, `reviewedBy: null`, `reviewedAt: null`, `safetyReview: null`, `nutrition: { status: 'unknown' }` và bị chặn khỏi production bundle bởi `scripts/assert-public-dist.mjs`.
- **Không suy diễn công dụng y học / Đông y / dinh dưỡng:** Giao diện Wiki và `dishMetadata.ts` không chứa khẳng định phòng/chữa bệnh, dược tính Y học Cổ truyền hay giá trị kcal chưa kiểm định. Mọi món ăn chưa có dữ liệu mô tả trả về `null` (không hiển thị claim mặc định).
- **Từ điển nguyên liệu chính thống:** Tab Từ điển nguyên liệu trên Wiki chỉ đọc trực tiếp từ tập `ingredients` chuẩn hóa được truyền vào, không tự tổng hợp đối tượng `Ingredient` giả từ metadata.

## 2. Điều kiện mở khóa từng công thức lên Public

Một công thức chỉ được phép xuất hiện trên môi trường public khi đáp ứng đầy đủ:
1. Đạt schema `Recipe v1` và khớp mã băm `sha256RecipeDigest`.
2. Có nguồn tham chiếu hợp lệ và được xác nhận quyền văn bản (`rights.recipeText = 'approved'`).
3. Hoàn tất kiểm tra an toàn thực phẩm (`temperatureVerified`, `allergenClearanceVerified`, `servingProtocolCompliant` theo ADR-010, `measurementPolicyCompliant` theo ADR-009).
4. Có bản ghi phê duyệt chính thức của Chủ dự án (`ownerApproval`).

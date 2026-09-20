# 08 — REFERENCE SOURCES & DECISION LOG

Ngày lập nguồn: 2026-09-20. **Đây là danh sách liên kết cần kiểm chứng lại khi triển khai, không phải xác nhận trực tiếp hạn mức/giá hiện tại và không phải nguồn cho 30 công thức.** Quyết định sản phẩm chỉ là đề xuất đến khi chủ dự án duyệt trong `docs/decisions.md`.

## Official technical references
- Cloudflare Pages limits: https://developers.cloudflare.com/pages/platform/limits/ — kiểm tra quota, file limit, đồng thời build trước deploy.
- Cloudflare Pages Functions pricing: https://developers.cloudflare.com/pages/functions/pricing/ — xác định static vs Functions billing.
- Cloudflare D1 pricing: https://developers.cloudflare.com/d1/platform/pricing/ — chỉ cân nhắc phase 2; kiểm read/write/storage quota.
- Cloudflare D1 limits: https://developers.cloudflare.com/d1/platform/limits/ — hạn mức mỗi database/tài khoản.
- Cloudflare changelog D1 2026-09-01: https://developers.cloudflare.com/changelog/post/2026-09-01-d1-free-tier-limit-enforcement/ — kiểm lại tác động free tier, thông báo hết quota thay vì giả định ghi thành công.
- Google Drive API limits: https://developers.google.com/workspace/drive/api/guides/limits — rate/quota thay đổi; không làm primary DB.
- IndexedDB persistence/eviction: https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria — best-effort, incognito ephemeral; có export/import và error handling.
- GitHub protected branches: https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches — PR/status checks, hạn chế force push.
- Recipe structured data: https://developers.google.com/search/docs/appearance/structured-data/recipe — markup chỉ dùng dữ kiện công thức có thật.

## Food/content references
- USDA FoodData Central API: https://fdc.nal.usda.gov/api-guide/ — cần xem quyền dữ liệu, key, quota và mapping thực phẩm Việt tại lúc sử dụng.
- USDA FSIS safe food handling: https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/steps-keep-food-safe — nhiệt độ tâm và bảo quản theo nhóm thực phẩm, kiểm phiên bản phù hợp.
- USDA FSIS leftovers: https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/leftovers-and-food-safety — kiểm lại thời gian/lạnh thực tế.
- U.S. Copyright Office FAQ: https://www.copyright.gov/help/faq/faq-protect.html — tham khảo bản quyền Mỹ; không thay thế việc xác định quyền ảnh/văn bản tại Việt Nam.

## ADRs đề xuất

| ADR | Đề xuất | Trigger xem lại |
|---|---|---|
| 001 | Static-first JSON trên Git, không Drive làm DB | Cần đa thiết bị ghi |
| 002 | Domain TypeScript module thuần | Yêu cầu nền tảng mới |
| 003 | IndexedDB + export/import cá nhân | Backend/nhóm |
| 004 | Recommendation rule-based | Dữ liệu AI đã được đánh giá + ngân sách |
| 005 | Mục tiêu 30 recipes verified | Năng lực kiểm duyệt thực tế |
| 006 | Hoãn rating công khai/nhóm sau MVP | Chủ dự án đổi scope |
| 007 | Cloudflare Pages; D1 tùy chọn sau MVP | Giá, quota, compliance |
| 008 | Không đoán conversion, kcal hoặc giá cửa hàng | Có nguồn/cấp phép chính xác |

Thay ADR phải ghi ảnh hưởng, migration, test, agent liên quan và xin chấp thuận chủ dự án. Source URL được liệt kê không đồng nghĩa đã đọc từng URL trong lượt nhập tài liệu.
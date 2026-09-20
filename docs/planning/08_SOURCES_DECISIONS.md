# 08 — VERIFIED REFERENCE SOURCES & DECISION LOG

Ngày tra cứu: 2026-09-20. Nguồn dưới đây là tài liệu kỹ thuật/chính sách tham khảo, KHÔNG phải nguồn xác thực cho 30 công thức cụ thể. Agent AGY phải lập source register riêng cho từng công thức.

## Official technical sources
- Cloudflare Pages limits: https://developers.cloudflare.com/pages/platform/limits/ — Free: 500 builds/month, 20.000 files/site, một build đồng thời; kiểm tra lại trước deploy.
- Cloudflare Pages Functions pricing: https://developers.cloudflare.com/pages/functions/pricing/ — static asset không gọi Functions không tính request quota; API runtime dùng Workers quota.
- Cloudflare D1 pricing: https://developers.cloudflare.com/d1/platform/pricing/ — Free: 5 triệu rows read/day, 100.000 rows write/day, 5GB storage/account; kết hợp xem database size cap trong limits.
- Cloudflare D1 limits: https://developers.cloudflare.com/d1/platform/limits/ — Free tối đa 500MB/database, 10 databases/account theo bảng 2026.
- **D1 change 2026-09-01:** https://developers.cloudflare.com/changelog/post/2026-09-01-d1-free-tier-limit-enforcement/ — hết quota read/write => query fail đến midnight UTC. Plan Phase 2 phải handling, không coi là transparent auto overage.
- Google Drive API limits, updated 2026: https://developers.google.com/workspace/drive/api/guides/limits — quota/fee và rate limit thay đổi 2026, nên Drive không là primary operational DB.
- IndexedDB/persistence/eviction: https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria — best-effort eviction, incognito ephemeral, export recovery cần thiết.
- GitHub protected branches: https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches — require PR/status checks, prevent force push.
- Recipe SEO structured data: https://developers.google.com/search/docs/appearance/structured-data/recipe — Recipe markup cần dữ kiện thực; không giả review ratings.

## Food/content sources
- USDA FoodData Central API: https://fdc.nal.usda.gov/api-guide/ — dữ liệu CC0, đề nghị ghi nguồn; API key phải giữ bí mật, default 1000 requests/hour/IP; bản thực phẩm cần mapping ngữ cảnh món Việt.
- USDA FSIS food safety temperatures: https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/steps-keep-food-safe — nhiệt độ tâm theo nhóm thực phẩm, yêu cầu bảo quản; cần làm tròn Celsius và xác nhận nhóm tương ứng.
- USDA FSIS leftovers: https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/leftovers-and-food-safety — quy tắc 2h, 1h khi môi trường >90°F, bảo quản đúng.
- U.S. Copyright Office recipe FAQ: https://www.copyright.gov/help/faq/faq-protect.html — danh sách nguyên liệu và phần diễn đạt độc lập có phạm vi bảo hộ khác nhau theo luật Mỹ; không thay thế đánh giá quyền sử dụng tại Việt Nam.

## Decision records (proposed, pending owner approval)
| ADR | Decision | Rationale | Revisit trigger |
|---|---|---|---|
| ADR-001 | Static-first JSON Git, not Drive as DB | Tối thiểu chi phí, versioning/PR/QA, phù hợp public read | Cần ghi dữ liệu đa thiết bị |
| ADR-002 | Domain TypeScript pure module | Tái sử dụng UI Android/PWA/Backend; dễ test | Ràng buộc nền tảng mới |
| ADR-003 | IndexedDB local session + export/import | Không có login/backend; chống phụ thuộc mạng | Cần nhóm/đa thiết bị |
| ADR-004 | Rule-based recipe recommendation | Có thể giải thích, tái lập, không tốn AI runtime | Có dataset hiệu năng tốt và kinh phí AI |
| ADR-005 | 30 verified recipes trước khi scale | QA, copyright, kcal/an toàn được quản lý | Chứng minh throughput biên tập |
| ADR-006 | Public ratings và nhóm hoãn sau MVP | Cần identity + moderation + server transactional | Chủ dự án yêu cầu launch nhóm ngay |
| ADR-007 | Cloudflare Pages; D1 optional Phase 2 | Static free trước; D1 quotas 2026 thay đổi | Chi phí, quota hoặc region compliance |
| ADR-008 | No fake ingredient conversion or store pricing | Ngăn kết quả shopping và dinh dưỡng sai | Có dữ liệu quy đổi/merchant được cấp phép |

**Quy tắc ADR:** reviewer tạo đề xuất thay đổi nêu impact, migrations, tests, affected agents; chủ dự án xác nhận trước khi khóa lại. Không coi bảng trên là quyết định đã phê duyệt hoặc đã cập nhật repo.

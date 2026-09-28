# AGY — WEB-MVP-CLOSURE implementation packet

Stage: `WEB-MVP-CLOSURE-20260928`  
Baseline bắt buộc: `main@d0066be3421d7a4af161a1a18c77bacc3838c635` hoặc main mới hơn sau khi fetch.  
Tracking: #80, #3, #4, #12, #72, #62.

## 0. Trước khi làm

Đọc live `AGENTS.md`, `README.md`, `docs/decisions.md`, `docs/planning/`, `docs/task-board.md`, packet này và issues #3/#4/#12/#72/#62. Kiểm tra PR/branch mới nhất trước khi sửa. Không tin snapshot chat.

AGY được phép tự tạo branch/commit/PR cho phần được giao. Không force-push, không merge, không sửa `src/`, `tests/`, `schemas/`, CI, README, board, decisions hoặc research batch của agent khác.

## A1 — Canonical ingredient/source reconciliation

Owner files:
- `content/ingredients/*.json`
- `content/sources.json`

Mục tiêu:
1. Đối chiếu 10 canonical ingredient hiện có với evidence mới và source register.
2. Chuẩn hóa ID/alias/form/SKU/purchase grouping chỉ khi có provenance đủ rõ.
3. Collision/alias mơ hồ phải fail closed; không tự gộp mustard greens/choy sum hay raw/cooked forms.
4. Không tự suy density, piece→gram, spoon→gram, edible yield, kcal, giá, allergen clearance.
5. Mỗi conversion/claim cần source/evidence phù hợp; thiếu thì giữ unknown/review.

Acceptance:
- `npm run validate:content` PASS.
- Không phá schema v1.
- PR nêu từng ID/source thay đổi, nguồn, uncertainty và rollback.

## A2 — Batch 1 normalization candidates (#01/#02/#19)

Không tạo recipe public chỉ để đạt số lượng.

Input authority:
- evidence đã merge/main;
- #72 S/P/M protocol;
- finding được Maintainer/QA ghi trên GitHub.

Quy tắc:
- #01 Trứng luộc: baseServings và conflict muối/chanh vẫn HOLD nếu chưa có S/P phù hợp.
- #02 Bánh mì ốp la: không tự lấp carrot/tomato/oil/sauce quantity nếu source conflict/chưa rõ; packaged sauces cần SKU/allergen evidence tương ứng.
- #19 Cải ngọt xào tỏi: không tự normalize spoon→mass, “ít” dầu, hoặc weight stage nếu evidence chưa đủ.
- Unknown phải giữ unknown; `scaling:'review'` nếu chưa có evidence scale.

Output:
- Chỉ tạo/điều chỉnh candidate content khi Maintainer đã ghi acceptance evidence cụ thể.
- Nếu chưa đủ gate, trả ledger blocker thay vì dựng placeholder.

## A3 — Publication candidate preparation

Owner file chỉ khi được Maintainer mở gate:
- `content/publication-manifest.json`
- recipe JSON path được Maintainer chỉ định cụ thể.

AGY được:
- tính canonical digest bằng tool/script đã merge;
- chuẩn bị candidate manifest entry;
- liên kết evidence/reviewer/rights fields có thật.

AGY không được:
- tự ký QA/Owner;
- tự đổi `verified/published`;
- tự coi green CI là rights/safety approval;
- đưa recipe HOLD vào public catalog.

Zero-approved manifest là trạng thái hợp lệ.

## Branch/PR

Khuyến nghị tách:
- `content/AGY-T03-reconcile`
- `content/AGY-P4-batch1-normalize`
- `content/AGY-publication-candidates` chỉ khi gate mở.

Không gom nhiều task có owner/evidence khác nhau vào một PR lớn.

## Báo cáo cuối

`task | status | owner=AGY | branch/PR/full SHA | files | validate/tests | source/evidence | blockers | next Maintainer action`.

# WEB-MVP-CLOSURE-20260928 — Stage charter

Current accepted baseline: `main@43b73cb8fa0003300e894f32a7c62b54cc7a90bc`  
Evidence: post-main CI #252 / run `36389485596` SUCCESS.  
Tracking issue: #80.

## 1. Mục tiêu

Đóng Web MVP theo acceptance thật. Không đồng nhất “code đã merge” với “MVP/release đã hoàn tất”.

Quy tắc điều phối mới của Project Owner:
- **Task cần sửa code/test/build/CI:** viết thành Markdown packet để người dùng chuyển cho code agent.
- **Task không cần code:** Maintainer hiện tại trực tiếp thực hiện và chịu trách nhiệm evidence/acceptance.

## 2. Vai trò

| Vai trò | Owner stage này | Phạm vi |
|---|---|---|
| Project Owner authority | Người dùng | Scope lớn, chi phí, secret/quyền, production publication/deploy cuối cùng |
| Maintainer / operational owner | ChatGPT maintainer hiện tại | Toàn bộ non-code: kiến trúc, governance, research/source audit, content/data normalization, rights/safety evidence review, QA coordination, asset review, task board, publication/release gate |
| Code implementation | Code agent theo Markdown packet | Chỉ `src/**`, `tests/**`, scripts/build/CI/PWA/SEO/UI integration và code defects được ghi trong code packet |
| Physical cook-test / measurement | Người thật được ghi danh | S/P/M evidence #72; AI không được đứng tên |

### Owner transfer có hiệu lực trong stage

Theo chỉ đạo Project Owner, các task non-code trước đây giao AGY được chuyển sang Maintainer cho stage này. Điều này gồm `content/**` normalization/provenance work khi không cần sửa schema/code. AGY packet cũ được giữ như lịch sử nhưng không còn active assignment.

Nếu một việc content/data phát sinh **thay đổi schema, validator, generator hoặc code**, phần code đó phải tách thành Markdown code task; Maintainer vẫn giữ evidence/content decision.

## 3. Workstreams

### G0 — Governance truthfulness
Owner: Maintainer.  
README/board/issue/PR triage phải khớp main và không overclaim Web MVP/release.

### G1 — T14 browser QA
Owner: Maintainer.  
Maintainer lập test matrix, chạy/đánh giá browser evidence thực khi có môi trường phù hợp, ghi PASS/FAIL/NOT_RUN. Mọi defect cần sửa code được tách sang code packet/issue.

### G2 — Content & evidence
Owner: Maintainer.  
Maintainer tự audit nguồn, xử lý canonical ingredient/source provenance, Batch 1 #01/#02/#19, rights/safety/evidence ledger và content normalization. Không có bằng chứng thì HOLD. Physical P/M vẫn bắt buộc người thật.

### G3 — Technical closure
Owner implementation: code agent qua `docs/governance/CODE_TASKS_WEB_MVP_CLOSURE_20260928.md`.  
Hiện gồm PWA/offline, basic SEO theo trusted projection, T14 harness, asset integration sau review và defect lane.

### G4 — Asset review
Owner non-code review: Maintainer.  
PR #64/asset pack được Maintainer rà file, ownership/licensing, completeness, manifest, accessibility requirements. Chỉ phần React/UI integration nếu cần code mới giao code agent.

### G5 — Trusted publication & release
Owner acceptance: Maintainer + human Owner authority.  
Maintainer chuẩn bị/kiểm candidate content và manifest evidence. Chỉ recipe có QA + rights + Owner approval mới được allowlist. Zero-approved phải safe-empty. Production deploy/release cần Owner quyết định cuối.

## 4. Exit gate

Stage chỉ được đề nghị DONE khi:
1. Governance truthful.
2. Các code task cần thiết đã merge với exact-head + post-main CI xanh.
3. T14 có browser evidence thật hoặc Owner ghi risk disposition rõ.
4. Content QA/evidence đạt theo từng recipe; unresolved vẫn HOLD.
5. Publication manifest chỉ chứa approved entries; dist không leak.
6. SEO/PWA đạt code + browser acceptance.
7. Deployed SHA/rewrite được xác minh và Owner phê duyệt release.

## 5. Báo cáo

`task | status | owner | branch/PR/full SHA | files | tests/evidence | blockers | next action`.

Không tuyên bố code agent tự động nhận task. Markdown packet chỉ là handoff artifact; người dùng chuyển cho agent khi muốn thực thi.

# Quy trình làm việc của local agent

## A. Kiểm tra đầu phiên (chỉ đọc)

Chạy tại thư mục repository, trên Windows PowerShell hoặc shell hỗ trợ Git:

```sh
git rev-parse --show-toplevel
git remote -v
git status --short --branch
git branch -vv
git fetch origin --prune
git log -5 --oneline --decorate
```

Chỉ tiếp tục nếu `origin` đúng `MMSsy596/Solar_Master_Chef`, task có owner rõ và branch đúng. Nếu working tree đã có thay đổi chưa commit: **không** checkout/pull/rebase/reset tự động; đọc diff, báo chủ sở hữu thay đổi và dùng worktree riêng khi phù hợp. `fetch` không đồng nghĩa các file đang làm đã được cập nhật.

## B. Tạo workspace tách biệt

Khi `main` local sạch và không có công việc của agent khác, cập nhật bằng fast-forward:

```sh
git switch main
git pull --ff-only origin main
git switch -c feat/Txx-short-task
```

Nếu `main`/working tree bận hoặc nhiều agent chạy song song, dùng worktree riêng từ `origin/main`:

```sh
git fetch origin --prune
git worktree add -b feat/Txx-short-task ../smc-Txx origin/main
```

Tên nhánh là ví dụ, thay `Txx` bằng task/Issue thật. Nếu branch đã có, **không** tạo lại tên và không tự xóa: kiểm tra `git branch -a`, PR và owner để tiếp tục đúng nhánh. Nhánh research hiện hữu phải được giữ nguyên.

## C. Trong khi thực hiện

- Đọc toàn bộ acceptance trong Issue, tài liệu liên quan và diff của PR phụ thuộc. Ghi rõ file được sở hữu, dependency, test và rollback.
- Commit nhỏ theo kết quả kiểm thử có thật; không sửa `main` trực tiếp. Trước khi ghi file được người khác sở hữu, comment Issue/PR đề nghị chuyển giao hoặc mở ADR.
- Kiểm tra `git diff --check` và `git status`; không commit `.env`, token, cookie, cấu hình tài khoản, dữ liệu cá nhân hoặc file tạm.
- Sau khi branch liên quan merge: fetch, kiểm tra khác biệt, đồng bộ bằng merge/rebase **chỉ khi worktree sạch và đã hiểu lịch sử**; không force-push nhánh cộng tác.

## D. Trước PR

```sh
git status --short
git diff --check
git diff --stat origin/main...HEAD
git log --oneline origin/main..HEAD
```

Chạy kiểm thử thật theo `QUALITY_GATES.md`, rồi `git push -u origin <branch-name>` trên đúng branch. Mở PR vào `main`, liên kết Issue, nêu test, commit, blocker, rủi ro và phạm vi file. Không tự merge khi chưa qua review/acceptance. PR đã mở là `review`, không phải `done`.

## E. Trường hợp lỗi

- `pull --ff-only` thất bại: không ép reset; đọc log và xin Maintainer phương án đồng bộ.
- Conflict: xem từng hunk, xác định owner từng file, phối hợp qua PR; không chọn hàng loạt `ours/theirs`.
- Không có quyền push: tạo bản vá bằng `git diff`/`git format-patch`, đính kèm handoff, yêu cầu cấp đúng quyền; không yêu cầu chia sẻ PAT qua chat.
- Thao tác có thể phá hủy (xóa dữ liệu, reset cứng, force push, xoá nhánh của người khác), thay đổi phí hoặc phát hành công khai: dừng và xin phê duyệt riêng.

Không chạy lệnh push, pull, test hoặc ping theo lịch định kỳ nếu không có automation thực sự được cấu hình và ủy quyền.

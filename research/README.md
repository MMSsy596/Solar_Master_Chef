# Research Workspace (Solar Master Chef)

Thư mục này dành riêng cho việc lưu trữ các yêu cầu nghiên cứu, gói nguồn thủ công (source packs), và kết quả trích xuất tự động (dossiers/exports).

## Cấu trúc thư mục:
- `requests/`: Chứa các tệp `ManualSourcePack` do người dùng hoặc ChatGPT xuất ra.
- `exports/`: Kết quả chạy CLI tự động (`dossier.json`, `dossier.md`, `candidate-recipes/`, `prompt-package.txt`).

## Lệnh thực thi:
```bash
# Chế độ giả lập (offline / CI)
npm run research:dish -- --name "trứng chiên" --provider mock

# Chế độ thủ công qua gói nguồn
npm run research:dish -- --name "trứng chiên" --provider manual --input research/requests/trung-chien-source-pack.json

# Xuất gói Prompt AI để gửi ChatGPT
npm run research:dish -- --name "trứng chiên" --prompt-pack
```

> **Lưu ý:** Hồ sơ trong thư mục này là tài liệu nghiên cứu kỹ thuật (`research / draft`), **tuyệt đối không phải quyết định xuất bản công khai** và không được tự động chiếu ra catalog công khai.

# OpenDash Theme Projects

Kho lưu trữ Git riêng tư chứa source chuẩn đã duyệt, blueprint tái tạo demo, manifest media/tài nguyên, cấu hình tương thích theo hồ sơ CMS, ghi chú phát hành và sổ phát hành bất biến cho các theme OpenDash CMS (RFC 001).

## Cấu trúc chuẩn

```text
catalog.json
themes/<slug>/
  project.json
  CHANGELOG.md
  routes.json
  theme/                 # Chỉ chứa tệp mã nguồn văn bản (HTML, CSS, JS/MJS, JSON, SVG đã kiểm tra, giấy phép)
  blueprint/
    blueprint.json
    setup.json           # Tùy chọn
    reading.json         # Tùy chọn
    layouts.json         # Tùy chọn
    terms.json           # Tùy chọn (V2)
    media-manifest.json  # Tham chiếu SHA-256 tới Object Storage private
  compatibility/
    <profile>/           # Overlay đã duyệt cho từng hồ sơ CMS đích
  migrations/
  tests/
ledger/
  releases.jsonl         # Sổ phát hành nối thêm (append-only hash chain)
signing/
  allowed_signers        # Public key Ed25519 xác minh chữ ký release.json
```

## Quy tắc bắt buộc

- **Cấm lưu trong Git:** SQLite/DB, file `.zip`/`.tar.zst`, binary ảnh/video/font thô, token/mật khẩu/signed URL, dữ liệu đơn hàng/form thật, ảnh mẫu đối chiếu hoặc file trong `blueprint/media/`.
- **Kiểm tra trước PR:** Chạy `python3 scripts/validate_repo.py` (CI read-only không cần kết nối Panel hoặc Studio).

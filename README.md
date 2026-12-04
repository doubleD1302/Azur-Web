# Azur Promilia Việt Hóa — Web Portal

Trang tải chính thức ứng dụng cài Tiếng Việt cho **Azur Promilia (bản Nhật)** trên điện thoại Android 11+.

- **Trang trực tuyến (GitHub Pages):** https://doubled1302.github.io/Azur-Web/
- **Kênh phát hành bộ cài:** [Airbone2107/AzurPromiliaVietnameseTranslation](https://github.com/Airbone2107/AzurPromiliaVietnameseTranslation/releases)

## Tính năng chính

- Đồng bộ trực tiếp phiên bản mới nhất, dung lượng, link tải `.apk` và mã kiểm tra `SHA-256` từ GitHub Releases (kèm bộ nhớ đệm `ETag` / `304` và bản lưu dự phòng `public/data/github-snapshot.json`).
- Giao diện chuẩn ngôn ngữ thiết kế Launcher gốc Azur Promilia, phông chữ **Be Vietnam Pro** rõ nét dễ đọc và nội dung hướng dẫn 5 bước dễ hiểu.
- Tự động kiểm thử (`Vitest`) và triển khai lên **GitHub Pages** qua GitHub Actions mỗi khi cập nhật nhánh `main`.

## Chạy thử trên máy

```bash
npm install
npm run sync:github
npm test
npm run dev
```

Build bản phát hành tĩnh (`dist/`):

```bash
npm run build
npm run preview
```

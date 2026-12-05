# Frontend — Giới thiệu Sản phẩm (`myapp`)

Frontend viết bằng **React + Vite + Bootstrap 5** (hỗ trợ Dark / Light mode), kết nối tới GraphQL backend trong thư mục `../graphql-csdl`.

> Xem hướng dẫn tổng quan toàn bộ dự án tại [../README.md](../README.md).

## 1. Yêu cầu

- **Node.js 22.5+**
- Đã khởi chạy backend `graphql-csdl` tại cổng `4000`.

## 2. Cài đặt sau khi tải từ Git

Vì `.gitignore` bỏ qua `node_modules/`, `dist/` và `.env`, cần cài lại thư viện trước khi chạy:

```bash
cd myapp
npm install
npm run dev
```

Truy cập `http://localhost:5173` trên trình duyệt.

- Nếu muốn máy khác trong mạng LAN truy cập: chạy `npm run dev:lan` (mặc định frontend tự gọi API ở cổng `4000` trên cùng hostname).
- Nếu muốn trỏ sang địa chỉ API riêng: tạo file `.env` từ `.env.example` và điền `VITE_API_URL`.

## 3. Các lệnh

- `npm run dev`: Chạy máy chủ phát triển (localhost)
- `npm run dev:lan`: Chạy máy chủ phát triển mở cho mạng LAN
- `npm run build`: Đóng gói bản production vào `dist/`
- `npm run lint`: Kiểm tra mã nguồn bằng ESLint

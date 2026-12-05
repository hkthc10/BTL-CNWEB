# Backend GraphQL (`graphql-csdl`)

Backend GraphQL sử dụng **Apollo Server 5 + SQLite tích hợp sẵn (`node:sqlite`) + JWT**. Không cần cài phần mềm CSDL ngoài.

> Xem hướng dẫn tổng quan toàn bộ dự án tại [../README.md](../README.md).

## 1. Yêu cầu

- **Node.js 22.5+**

## 2. Cài đặt sau khi tải từ Git

Vì `.gitignore` bỏ qua `node_modules/` và `.env`, cần chạy `npm install` trước khi khởi động:

```bash
cd graphql-csdl
npm install
npm start
```

- Server chạy mặc định tại `http://localhost:4000/`.
- Nếu chưa có file `database.db`, server tự động tạo CSDL cùng 2 bảng `NGUOI_DUNG` và `SAN_PHAM`.
- *(Tùy chọn)* Tạo file `.env` từ `.env.example` nếu muốn đổi `PORT`, `JWT_SECRET` hoặc `DB_FILE`.

## 3. Phân quyền API

- **Công khai**: `products`, `product`, `signup`, `signin`
- **Đã đăng nhập**: `me`, `signout`, `user` (chỉ xem chính mình trừ Admin), `bootstrapAdmin` (chỉ hoạt động khi hệ thống chưa có Admin)
- **Cộng tác viên (`Cap_Do >= 1`) & Admin**: `addProduct`, `editProduct`
- **Chỉ Admin (`Cap_Do = 2`)**: `delProduct`, `users`, `setUserRank`, `deleteUser`, `clearAllUsers`

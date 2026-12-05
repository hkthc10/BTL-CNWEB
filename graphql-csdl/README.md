# GraphQL Backend (`graphql-csdl`)

Backend GraphQL sử dụng **Apollo Server 5 + SQLite tích hợp sẵn (`node:sqlite`) + JWT**. Không cần cài đặt phần mềm quản trị CSDL.

## 1. Yêu cầu

- **Node.js** phiên bản **22.5+**

## 2. Cài đặt & Khởi chạy

```bash
npm install
npm start
```

- Server chạy mặc định tại `http://localhost:4000/`.
- Dữ liệu được lưu tự động vào file `database.db` ngay trong thư mục `graphql-csdl`.
- Nếu muốn đổi cổng, khóa bí mật JWT hoặc tên file CSDL, sao chép `.env.example` thành `.env` và chỉnh sửa:
  ```env
  PORT=4000
  JWT_SECRET=bi_mat
  DB_FILE=./database.db
  ```

## 3. Phân quyền API

- **Công khai**: `products`, `product`, `signup`, `signin`
- **Đã đăng nhập**: `me`, `signout`, `user` (chỉ xem chính mình trừ Admin), `bootstrapAdmin` (chỉ dùng được khi hệ thống chưa có Admin)
- **Cộng tác viên (`Cap_Do >= 1`) & Admin**: `addProduct`, `editProduct`
- **Chỉ Admin (`Cap_Do = 2`)**: `delProduct`, `users`, `setUserRank`, `deleteUser`, `clearAllUsers`

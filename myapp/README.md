# Giới thiệu Sản phẩm (React + Vite + Bootstrap 5)

Ứng dụng web giới thiệu thông tin sản phẩm kết nối GraphQL backend (`graphql-csdl`), sử dụng **SQLite tích hợp sẵn trong Node.js** (không cần cài đặt phần mềm CSDL) và hỗ trợ phân quyền 3 cấp (**Admin**, **Cộng tác viên**, **Người dùng**).

## 1. Yêu cầu môi trường

- Chỉ cần cài **Node.js** phiên bản **22.5+** (khuyến nghị bản LTS mới nhất).
- **Không cần** cài đặt SQL Server, MySQL hay Docker; Bootstrap đã được đóng gói cục bộ nên chạy được cả khi không có Internet.

## 2. Cài đặt & Chạy trên máy mới

> Lưu ý: Không copy thư mục `node_modules` từ máy khác sang, hãy cài lại bằng `npm install`.

### Bước 1: Chạy Backend (`graphql-csdl`)

```bash
cd graphql-csdl
npm install
npm start
```

Backend chạy mặc định tại `http://localhost:4000/` và **tự động tạo** file CSDL `database.db` cùng 2 bảng `NGUOI_DUNG`, `SAN_PHAM`. *(Muốn giữ sẵn dữ liệu khi chuyển sang máy khác, chỉ cần copy kèm file `database.db`.)*

### Bước 2: Chạy Frontend (`myapp`)

Mở cửa sổ terminal thứ hai:

```bash
cd myapp
npm install
npm run dev
```

Mở trình duyệt tại địa chỉ hiển thị trên terminal (mặc định `http://localhost:5173`).

### Truy cập từ máy khác trong cùng mạng LAN (tùy chọn)

1. Chạy backend (`npm start` trong `graphql-csdl`) và mở cổng `4000`, `5173` trên tường lửa nếu bị chặn.
2. Chạy frontend ở chế độ LAN:
   ```bash
   npm run dev:lan
   ```
3. Từ máy khác, mở `http://<IP-máy-chủ>:5173`. Frontend sẽ tự gọi API tại cổng `4000` trên cùng địa chỉ IP máy chủ (hoặc chỉnh trong `myapp/.env` theo mẫu `.env.example`).

## 3. Hướng dẫn sử dụng & Phân quyền

Hệ thống gồm **3 cấp tài khoản**:

| Vai trò | Cấp (`Cap_Do`) | Quyền hạn |
|---|:---:|---|
| **Người dùng** | `0` | Xem trang chủ, tìm kiếm, sắp xếp, xem danh mục & chi tiết sản phẩm. |
| **Cộng tác viên** | `1` | Toàn bộ quyền Người dùng + vào mục **Quản lý** để **thêm** và **chỉnh sửa** sản phẩm. |
| **Admin** | `2` | Toàn quyền: thêm, sửa, **xóa sản phẩm** + vào **Quản trị → Người dùng** để xem danh sách, **phân quyền** và **xóa tài khoản**. |

### Cách tạo tài khoản Admin đầu tiên

1. Vào mục **Đăng ký** để tạo tài khoản mới (mặc định là **Người dùng**).
2. Khi hệ thống **chưa có Admin nào**, nhấn tổ hợp phím **`Alt + Enter`** sau khi đăng nhập để nâng tài khoản đó thành **Admin**.
3. Sau khi đã có Admin, dùng tài khoản Admin vào **Quản trị → Người dùng** để cấp quyền **Cộng tác viên** hoặc **Admin** cho các tài khoản khác.

## 4. Các lệnh thường dùng

| Lệnh | Thư mục | Mô tả |
|---|---|---|
| `npm start` | `graphql-csdl` | Khởi động GraphQL API server (cổng 4000) |
| `npm run dev` | `myapp` | Chạy frontend trên máy cục bộ |
| `npm run dev:lan` | `myapp` | Chạy frontend cho phép máy khác trong mạng LAN truy cập |
| `npm run build` | `myapp` | Đóng gói bản production vào thư mục `dist/` |
| `npm run lint` | `myapp` | Kiểm tra lỗi ESLint |

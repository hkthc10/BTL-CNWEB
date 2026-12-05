# Web Giới thiệu Thông tin Sản phẩm

Dự án gồm 2 thư mục chính:
- `graphql-csdl/` — Backend GraphQL (**Apollo Server 5 + SQLite tích hợp sẵn `node:sqlite` + JWT**)
- `myapp/` — Frontend (**React + Vite + Bootstrap 5**, hỗ trợ **Dark / Light mode**)

---

## 1. Yêu cầu môi trường

- **Node.js phiên bản 22.5 trở lên** (tải tại https://nodejs.org — khuyến nghị bản LTS mới nhất).
- **Không cần** cài đặt SQL Server, MySQL, Docker hay phần mềm CSDL nào khác.

---

## 2. Hướng dẫn cài đặt sau khi tải từ Git

Vì dự án có `.gitignore` bỏ qua `node_modules/`, `dist/` và `.env`, nên sau khi `git clone` (hoặc tải ZIP về giải nén), bạn cần chạy `npm install` ở **cả 2 thư mục**:

### Bước 1: Tải mã nguồn
```bash
git clone <link-repo-cua-ban>
cd <ten-thu-muc-repo>
```

### Bước 2: Cài đặt & chạy Backend (`graphql-csdl`)
Mở Terminal 1:
```bash
cd graphql-csdl
npm install
npm start
```
- Backend sẽ chạy mặc định tại `http://localhost:4000/`.
- Nếu chưa có file `database.db`, server sẽ **tự động tạo mới** file `database.db` cùng 2 bảng `NGUOI_DUNG` và `SAN_PHAM`.
- *(Tùy chọn)* Nếu muốn đổi cổng hoặc khóa JWT, sao chép `.env.example` thành `.env` rồi chỉnh sửa (không bắt buộc vì đã có cấu hình mặc định).

### Bước 3: Cài đặt & chạy Frontend (`myapp`)
Mở Terminal 2:
```bash
cd myapp
npm install
npm run dev
```
- Mở trình duyệt tại địa chỉ hiển thị trên terminal (mặc định `http://localhost:5173`).
- Bootstrap đã được cài trực tiếp trong `package.json`, nên sau khi chạy `npm install` xong có thể dùng hoàn toàn bình thường kể cả khi mất mạng.

### Chạy qua mạng LAN (tùy chọn)
Nếu muốn máy khác trong cùng mạng Wi-Fi/LAN truy cập vào máy đang chạy server:
1. Chạy backend như bình thường (`npm start` trong `graphql-csdl`).
2. Chạy frontend bằng lệnh:
   ```bash
   npm run dev:lan
   ```
3. Truy cập từ máy khác theo địa chỉ `http://<IP-máy-chủ>:5173` (mở cổng `4000` và `5173` trên tường lửa nếu bị chặn).

---

## 3. Hướng dẫn sử dụng

### Các tính năng chính
- **Trang chủ & Danh mục sản phẩm**: Xem sản phẩm nổi bật, tìm kiếm theo tên/mô tả, sắp xếp (`Mới nhất`, `Cũ nhất`, `Tên A → Z`, `Tên Z → A`), phân trang (8 sản phẩm/trang) và hiển thị **Ngày đăng**.
- **Chi tiết sản phẩm**: Xem hình ảnh, ngày đăng, mô tả chi tiết và gợi ý các sản phẩm khác.
- **Chế độ Sáng / Tối (Light / Dark)**: Nhấn nút **`☀ Light` / `☾ Dark`** trên thanh điều hướng (hoặc ở trang Đăng nhập / Đăng ký), hệ thống tự động lưu lựa chọn.

### Phân quyền 3 cấp

| Vai trò | Cấp (`Cap_Do`) | Quyền hạn |
|---|:---:|---|
| **Người dùng** | `0` | Xem trang chủ, tìm kiếm, sắp xếp, xem danh mục & chi tiết sản phẩm. |
| **Cộng tác viên** | `1` | Quyền Người dùng + vào mục **Quản lý** để **thêm** và **chỉnh sửa** sản phẩm. |
| **Admin** | `2` | Toàn quyền: thêm, sửa, **xóa sản phẩm** + vào **Quản trị → Người dùng** để xem danh sách, **phân quyền** và **xóa tài khoản**. |

### Cách tạo tài khoản Admin đầu tiên (khi CSDL chưa có Admin)
1. Vào mục **Đăng ký** để tạo tài khoản mới (mặc định là **Người dùng**).
2. Ngay sau khi đăng nhập, nhấn tổ hợp phím **`Alt + Enter`** để nâng tài khoản đó thành **Admin**.
3. Từ lúc đã có Admin, chỉ Admin mới có thể vào **Quản trị → Người dùng** để cấp quyền **Cộng tác viên** hoặc **Admin** cho các tài khoản khác.

---

## 4. Tóm tắt các lệnh

| Lệnh | Thư mục | Công dụng |
|---|---|---|
| `npm install` | `graphql-csdl` & `myapp` | Cài lại toàn bộ thư viện sau khi tải từ Git |
| `npm start` | `graphql-csdl` | Khởi động GraphQL backend (cổng 4000) |
| `npm run dev` | `myapp` | Chạy frontend trên máy cục bộ (cổng 5173) |
| `npm run dev:lan` | `myapp` | Chạy frontend cho phép máy khác trong LAN truy cập |
| `npm run build` | `myapp` | Đóng gói bản production vào `dist/` |
| `npm run lint` | `myapp` | Kiểm tra lỗi ESLint |

---

## 5. Lưu ý cho người đẩy code lên Git (`.gitignore`)

- `node_modules/`, `dist/`, `.env` đã được bỏ qua trong `.gitignore` (không đẩy lên Git).
- Đối với file `graphql-csdl/database.db`:
  - **Nếu muốn người tải về có sẵn dữ liệu mẫu**: giữ nguyên như hiện tại để đẩy kèm `database.db`.
  - **Nếu muốn mỗi người tự khởi tạo CSDL trắng mới**: thêm dòng `*.db` vào `graphql-csdl/.gitignore` trước khi commit.

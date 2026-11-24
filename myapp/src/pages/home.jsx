import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div>
      <h1>Chào mừng đến với Cửa hàng</h1>
      <p>Khám phá các thiết bị công nghệ mới nhất.</p>
      
      {/* Dùng Link biến thành nút bấm chuyển trang */}
      <Link to="/products">
        <button>Xem danh sách sản phẩm →</button>
      </Link>
    </div>
  );
}

import { Link, useParams } from 'react-router-dom';

export default function ProductDetail() {
  // Lấy con số :id từ đường dẫn URL
  const { id } = useParams();

  return (
    <div>
      <h2>Chi tiết sản phẩm mã số: #{id}</h2>
      <p>Đây là thông tin mô tả của sản phẩm {id} lấy từ backend...</p>

      {/* Link quay lại trang danh sách */}
      <Link to="/products">← Quay lại danh sách</Link>
    </div>
  );
}

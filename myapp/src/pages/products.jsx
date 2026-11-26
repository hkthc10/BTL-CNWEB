import { Link } from 'react-router-dom';

export default function Products() {
  return (
    <div>
      <h2>Danh sách sản phẩm</h2>
      {sampleProducts.map((item) => (
        <li key={item.id} style={{ marginBottom: '10px' }}>
          {item.name} - {item.price} {' '}

          {/* Chuyển sang đường dẫn động kèm ID, ví dụ: /products/1 */}
          <Link to={`/products/${item.id}`}>Xem chi tiết</Link>
        </li>
      ))}
    </div>
  );
}

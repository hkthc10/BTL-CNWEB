import { Link } from 'react-router-dom';

const sampleProducts = [
  { id: 1, name: 'Bàn phím cơ', price: '1.200.000đ' },
  { id: 2, name: 'Chuột không dây', price: '500.000đ' },
];

export default function Products() {
  return (
    <div>
      <h2>Danh sách sản phẩm</h2>
      <ul>
        {sampleProducts.map((item) => (
          <li key={item.id} style={{ marginBottom: '10px' }}>
            {item.name} - {item.price} {' '}
            
            {/* Chuyển sang đường dẫn động kèm ID, ví dụ: /products/1 */}
            <Link to={`/products/${item.id}`}>Xem chi tiết</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

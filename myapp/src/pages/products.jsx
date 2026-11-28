import { Link, Navigate, useNavigate } from 'react-router-dom';
import './signin&signup.css';
import { useEffect, useState } from 'react';
import { callGraphQL } from '../api';
import Item from '../components/item';

export default function Products() {
  const [products, setProducts] = useState([]);

  // Tự động chạy 1 lần ngay khi trang vừa tải xong
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await callGraphQL(`
          query {
            products {
              id
              name
              image
              description
            }
          }
        `);
        // Dữ liệu trả về nằm trong data.<tên_hàm_query>
        setProducts(data.products);
      } catch (err) {
        alert(err.message);
      }
    };

    fetchProducts();
  }, []);

  return (
    <div>
      <h2>Danh sách sản phẩm</h2>
      <div className='quick-access'>
        {products.map((product) => (
          <Item src={product.image} name={product.name} description={product.description} />
        ))}
      </div>
    </div>
  );
}

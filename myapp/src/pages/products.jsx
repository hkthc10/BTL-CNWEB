import { Link, Navigate, useNavigate } from 'react-router-dom';
import { BrowserRouter, Routes, Route, Outlet, useLocation } from 'react-router-dom';
import './signin&signup.css';
import { useContext, useEffect, useState } from 'react';
import { callGraphQL } from '../api';
import Item from '../components/item';
import { AppContext } from '../context/AppContext';

export default function Products() {
  const [products, setProducts] = useState([]);
  const { searchQuery } = useContext(AppContext);
  const navigate = useNavigate();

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
        setProducts(data.products || []);
      } catch (err) {
        if (err.message === 'Failed to fetch') {
          console.log(err);
        } else {
          alert(err.message);
        }
      }
    };

    fetchProducts();
  }, []);

  const keyword = searchQuery.trim().toLowerCase();
  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(keyword) ||
    (product.description || '').toLowerCase().includes(keyword)
  );

  return (
    <div>
      <h2>Danh sách sản phẩm</h2>
      <div className='quick-access'>
        {filteredProducts.length > 0 ? (
          filteredProducts.map((product) => (
            <Item key={product.id} id={product.id} src={product.image} name={product.name} description={product.description}>
            </Item>
          ))
        ) : (
          <p>{keyword ? 'Không tìm thấy sản phẩm nào.' : 'Chưa có sản phẩm nào.'}</p>
        )}
      </div>
    </div>
  );
}

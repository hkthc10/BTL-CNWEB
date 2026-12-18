import { Link, Navigate, useNavigate } from 'react-router-dom';
import { BrowserRouter, Routes, Route, Outlet, useLocation } from 'react-router-dom';
import './signin&signup.css';
import { useContext, useEffect, useState } from 'react';
import { callGraphQL } from '../api';
import Item from '../components/item';
import { AppContext } from '../context/AppContext';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [sortBy, setSortBy] = useState('newest');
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
              createdAt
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

  const getProductTime = (p) => (p.createdAt ? new Date(p.createdAt).getTime() : Number(p.id) || 0);

  const keyword = searchQuery.trim().toLowerCase();
  const filteredProducts = products
    .filter((product) =>
      product.name.toLowerCase().includes(keyword) ||
      (product.description || '').toLowerCase().includes(keyword)
    )
    .sort((a, b) => {
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name, 'vi');
      if (sortBy === 'name-desc') return b.name.localeCompare(a.name, 'vi');
      if (sortBy === 'oldest') return getProductTime(a) - getProductTime(b);
      return getProductTime(b) - getProductTime(a);
    });

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <h2 className="mb-0">Danh sách sản phẩm</h2>
        <div className="d-flex align-items-center gap-2">
          <label htmlFor="sortProducts" className="mb-0 text-secondary" style={{ fontSize: '14px' }}>
            Sắp xếp:
          </label>
          <select
            id="sortProducts"
            className="form-select form-select-sm"
            style={{ width: '180px' }}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="newest">Ngày đăng: Mới nhất</option>
            <option value="oldest">Ngày đăng: Cũ nhất</option>
            <option value="name-asc">Tên: A → Z</option>
            <option value="name-desc">Tên: Z → A</option>
          </select>
        </div>
      </div>
      <div className='quick-access'>
        {filteredProducts.length > 0 ? (
          filteredProducts.map((product) => (
            <Item
              key={product.id}
              id={product.id}
              src={product.image}
              name={product.name}
              description={product.description}
              createdAt={product.createdAt}
            />
          ))
        ) : (
          <p>{keyword ? 'Không tìm thấy sản phẩm nào.' : 'Chưa có sản phẩm nào.'}</p>
        )}
      </div>
    </div>
  );
}

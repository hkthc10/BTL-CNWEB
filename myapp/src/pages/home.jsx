import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { callGraphQL } from '../api';
import Item from '../components/item';
import defaultImg from '../assets/DefaultImg.png';
import { formatDate, formatImageSrc } from '../utils/roles';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    (async () => {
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
        if (!cancelled) {
          setProducts(data.products || []);
        }
      } catch {
        // Bỏ qua nếu backend chưa khởi động
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : '/products');
  };

  const spotlight = products[0] || null;
  const recentProducts = products.slice(spotlight ? 1 : 0, spotlight ? 5 : 4);

  return (
    <div>
      {/* Hero Banner tập trung tra cứu & giới thiệu sản phẩm */}
      <section className="p-4 p-md-5 mb-5 rounded-4 bg-body-tertiary border border-secondary-subtle">
        <div className="row align-items-center g-4">
          <div className="col-lg-8">
            <h1 className="display-6 fw-bold mb-3">
              Giới thiệu thông tin sản phẩm
            </h1>
            <p className="fs-5 text-secondary mb-4">
              Tìm hiểu hình ảnh, đặc điểm và mô tả chi tiết của từng sản phẩm một cách trực quan, nhanh chóng.
            </p>

            <form onSubmit={handleQuickSearch} className="d-flex flex-wrap gap-2" style={{ maxWidth: 540 }}>
              <input
                type="search"
                className="form-control flex-grow-1"
                placeholder="Nhập tên hoặc thông tin sản phẩm cần tìm..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button type="submit" className="btn btn-primary px-4">
                Tìm kiếm
              </button>
              <Link to="/products" className="btn btn-outline-secondary">
                Xem tất cả
              </Link>
            </form>
          </div>
        </div>
      </section>

      {/* Sản phẩm nổi bật */}
      {spotlight && (
        <section className="mb-5">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="h4 fw-bold mb-0">Sản phẩm nổi bật</h2>
          </div>

          <div className="card bg-body-tertiary border-secondary-subtle overflow-hidden">
            <div className="row g-0 align-items-center">
              <div className="col-md-5">
                <div className="ratio ratio-4x3 bg-body-secondary">
                  <img
                    src={formatImageSrc(spotlight.image) || defaultImg}
                    alt={spotlight.name}
                    className="w-100 h-100 object-fit-cover"
                  />
                </div>
              </div>
              <div className="col-md-7">
                <div className="card-body p-4">
                  <h3 className="card-title fw-bold mb-2">{spotlight.name}</h3>
                  {formatDate(spotlight.createdAt) && (
                    <p className="text-secondary small mb-3">
                      Ngày đăng: {formatDate(spotlight.createdAt)}
                    </p>
                  )}
                  <p className="card-text text-body mb-4" style={{ whiteSpace: 'pre-line' }}>
                    {spotlight.description || 'Xem chi tiết để biết thêm thông tin về sản phẩm này.'}
                  </p>
                  <Link to={`/itemDetail?id=${spotlight.id}`} className="btn btn-primary">
                    Xem thông tin chi tiết →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Danh sách sản phẩm mới cập nhật */}
      {recentProducts.length > 0 && (
        <section>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="h4 fw-bold mb-0">Sản phẩm khác</h2>
            <Link to="/products" className="text-decoration-none fw-semibold small">
              Xem danh mục đầy đủ →
            </Link>
          </div>
          <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">
            {recentProducts.map((product) => (
              <div className="col" key={product.id}>
                <Item
                  id={product.id}
                  src={product.image}
                  name={product.name}
                  description={product.description}
                  createdAt={product.createdAt}
                />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

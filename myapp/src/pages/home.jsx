import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { callGraphQL } from '../api';
import Item from '../components/item';
import defaultImg from '../assets/DefaultImg.png';
import { AppContext } from '../context/AppContext';
import {
  PRODUCT_CATEGORIES,
  formatDate,
  formatImageSrc,
  formatPrice,
  parseSpecs,
} from '../utils/roles';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState(null);
  const [query, setQuery] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterMsg, setNewsletterMsg] = useState('');
  const [submittingNews, setSubmittingNews] = useState(false);
  const { isCompared, toggleCompare, recentIds, showToast } = useContext(AppContext);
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
              category
              brand
              price
              specs
              sponsored
              views
              avgRating
              reviewCount
            }
            siteStats {
              totalProducts
              totalViews
              totalReviews
              avgRating
            }
          }
        `);
        if (!cancelled) {
          setProducts(data.products || []);
          setStats(data.siteStats || null);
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

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubmittingNews(true);
    setNewsletterMsg('');
    try {
      const data = await callGraphQL(
        `mutation Subscribe($email: String!) {
          subscribeNewsletter(email: $email)
        }`,
        { email: newsletterEmail.trim() }
      );
      const msg = data.subscribeNewsletter || 'Đăng ký thành công!';
      setNewsletterMsg(msg);
      showToast(msg, 'success');
      setNewsletterEmail('');
    } catch (err) {
      setNewsletterMsg(err.message);
      showToast(err.message, 'danger');
    } finally {
      setSubmittingNews(false);
    }
  };

  const spotlight = products.find((p) => p.sponsored) || products[0] || null;
  const trendingProducts = [...products]
    .sort((a, b) => (b.views || 0) - (a.views || 0))
    .slice(0, 4);
  const recentProducts = products
    .filter((p) => !spotlight || String(p.id) !== String(spotlight.id))
    .slice(0, 4);
  const viewedProducts = recentIds
    .map((rid) => products.find((p) => String(p.id) === String(rid)))
    .filter(Boolean)
    .slice(0, 4);

  const brandSummary = Object.values(
    products.reduce((acc, p) => {
      const b = (p.brand || '').trim();
      if (!b) return acc;
      if (!acc[b]) acc[b] = { name: b, count: 0, views: 0 };
      acc[b].count += 1;
      acc[b].views += Number(p.views || 0);
      return acc;
    }, {})
  ).sort((a, b) => b.views - a.views);

  const spotlightSpecs = spotlight ? parseSpecs(spotlight.specs).slice(0, 3) : [];

  return (
    <div>
      {/* Hero Banner có thống kê sống & chọn danh mục nhanh */}
      <section className="hero-banner p-4 p-md-5 mb-5 rounded-4 bg-body-tertiary border border-secondary-subtle">
        <div className="row align-items-center g-4">
          <div className="col-lg-8">
            <span className="badge text-bg-primary mb-3 px-3 py-2">
              Nền tảng Giới thiệu, So sánh & Đánh giá Sản phẩm Minh bạch
            </span>
            <h1 className="display-6 fw-bold mb-3">
              Khám phá thông tin sản phẩm chuẩn xác trước khi chọn mua
            </h1>
            <p className="fs-5 text-secondary mb-4">
              Tra cứu thông số kỹ thuật, giá tham khảo, so sánh trực quan và xem đánh giá thực tế từ cộng đồng người dùng.
            </p>

            <form
              onSubmit={handleQuickSearch}
              className="d-flex flex-wrap gap-2 mb-4"
              style={{ maxWidth: 580 }}
            >
              <input
                type="search"
                className="form-control flex-grow-1"
                placeholder="Tìm tên sản phẩm, thương hiệu, thông số..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button type="submit" className="btn btn-primary px-4">
                Tìm kiếm
              </button>
              <Link to="/compare" className="btn btn-outline-secondary">
                ⚖ So sánh
              </Link>
            </form>

            <div className="d-flex flex-wrap align-items-center gap-2">
              <span className="text-secondary small me-1">Danh mục nhanh:</span>
              {PRODUCT_CATEGORIES.filter((c) => c !== 'Khác').map((cat) => (
                <Link
                  key={cat}
                  to={`/products?category=${encodeURIComponent(cat)}`}
                  className="btn btn-outline-secondary btn-sm rounded-pill"
                >
                  {cat}
                </Link>
              ))}
            </div>
          </div>

          <div className="col-lg-4">
            <div className="row g-3">
              <div className="col-6">
                <div className="p-3 rounded-3 bg-body-secondary border border-secondary-subtle text-center">
                  <div className="fs-3 fw-bold text-primary">{stats?.totalProducts ?? products.length}</div>
                  <div className="small text-secondary">Sản phẩm</div>
                </div>
              </div>
              <div className="col-6">
                <div className="p-3 rounded-3 bg-body-secondary border border-secondary-subtle text-center">
                  <div className="fs-3 fw-bold text-info">{stats?.totalViews ?? 0}</div>
                  <div className="small text-secondary">Lượt tra cứu</div>
                </div>
              </div>
              <div className="col-6">
                <div className="p-3 rounded-3 bg-body-secondary border border-secondary-subtle text-center">
                  <div className="fs-3 fw-bold text-warning">
                    ★ {stats?.avgRating ? stats.avgRating.toFixed(1) : '5.0'}
                  </div>
                  <div className="small text-secondary">Điểm trung bình</div>
                </div>
              </div>
              <div className="col-6">
                <div className="p-3 rounded-3 bg-body-secondary border border-secondary-subtle text-center">
                  <div className="fs-3 fw-bold text-success">{stats?.totalReviews ?? 0}</div>
                  <div className="small text-secondary">Đánh giá cộng đồng</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sản phẩm nổi bật */}
      {spotlight && (
        <section className="mb-5">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="h4 fw-bold mb-0">Sản phẩm nổi bật</h2>
            {spotlight.sponsored && (
              <span className="badge text-bg-warning">Giới thiệu cùng đối tác</span>
            )}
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
                  <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                    <span className="badge text-bg-secondary">{spotlight.category}</span>
                    {spotlight.brand && (
                      <span className="text-secondary small">Thương hiệu: {spotlight.brand}</span>
                    )}
                    <span className="text-warning small fw-semibold ms-auto">
                      ★ {spotlight.avgRating > 0 ? spotlight.avgRating.toFixed(1) : 'Mới'} ({spotlight.reviewCount} đánh giá)
                    </span>
                  </div>

                  <h3 className="card-title fw-bold mb-1">{spotlight.name}</h3>
                  <div className="fs-4 fw-bold text-primary mb-2">{formatPrice(spotlight.price)}</div>

                  {formatDate(spotlight.createdAt) && (
                    <p className="text-secondary small mb-3">
                      Ngày đăng: {formatDate(spotlight.createdAt)} • 👁 {spotlight.views} lượt xem
                    </p>
                  )}

                  <p className="card-text text-body mb-3" style={{ whiteSpace: 'pre-line' }}>
                    {spotlight.description || 'Xem chi tiết để biết thêm thông tin về sản phẩm này.'}
                  </p>

                  {spotlightSpecs.length > 0 && (
                    <ul className="list-unstyled small text-secondary mb-4">
                      {spotlightSpecs.map((sp, i) => (
                        <li key={i}>
                          • <strong className="text-body">{sp.label}:</strong> {sp.value}
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="d-flex flex-wrap gap-2">
                    <Link to={`/itemDetail?id=${spotlight.id}`} className="btn btn-primary">
                      Xem thông tin chi tiết →
                    </Link>
                    <button
                      type="button"
                      className={`btn ${isCompared(spotlight.id) ? 'btn-secondary' : 'btn-outline-secondary'}`}
                      onClick={() => toggleCompare(spotlight.id)}
                    >
                      {isCompared(spotlight.id) ? '✓ Đã thêm so sánh' : '⚖ So sánh sản phẩm'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Sản phẩm được quan tâm nhất */}
      {trendingProducts.length > 0 && (
        <section className="mb-5">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h2 className="h4 fw-bold mb-0">Được quan tâm nhiều nhất</h2>
              <p className="text-secondary small mb-0">Xếp hạng theo lượt tra cứu thực tế của người dùng</p>
            </div>
            <Link to="/products" className="text-decoration-none fw-semibold small">
              Xem tất cả →
            </Link>
          </div>
          <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">
            {trendingProducts.map((product) => (
              <div className="col" key={product.id}>
                <Item
                  id={product.id}
                  src={product.image}
                  name={product.name}
                  description={product.description}
                  createdAt={product.createdAt}
                  category={product.category}
                  brand={product.brand}
                  price={product.price}
                  sponsored={product.sponsored}
                  views={product.views}
                  avgRating={product.avgRating}
                  reviewCount={product.reviewCount}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Mới cập nhật */}
      {recentProducts.length > 0 && (
        <section className="mb-5">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="h4 fw-bold mb-0">Mới cập nhật gần đây</h2>
            <Link to="/products" className="text-decoration-none fw-semibold small">
              Khám phá danh mục đầy đủ →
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
                  category={product.category}
                  brand={product.brand}
                  price={product.price}
                  sponsored={product.sponsored}
                  views={product.views}
                  avgRating={product.avgRating}
                  reviewCount={product.reviewCount}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Thương hiệu nổi bật */}
      {brandSummary.length > 0 && (
        <section className="mb-5">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h2 className="h4 fw-bold mb-0">Thương hiệu nổi bật</h2>
              <p className="text-secondary small mb-0">
                Chọn nhanh thương hiệu để xem toàn bộ sản phẩm cùng hãng
              </p>
            </div>
            <Link to="/rankings" className="text-decoration-none fw-semibold small">
              🏆 Xem bảng xếp hạng →
            </Link>
          </div>
          <div className="row row-cols-2 row-cols-sm-3 row-cols-lg-6 g-3">
            {brandSummary.map((b) => (
              <div className="col" key={b.name}>
                <Link
                  to={`/products?brand=${encodeURIComponent(b.name)}`}
                  className="card h-100 bg-body-tertiary border-secondary-subtle text-decoration-none product-card p-3 text-center"
                >
                  <div className="fw-bold text-body mb-1">{b.name}</div>
                  <div className="small text-primary fw-semibold">{b.count} sản phẩm</div>
                  <div className="text-secondary" style={{ fontSize: '0.75rem' }}>
                    👁 {b.views} lượt xem
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Sản phẩm bạn vừa xem gần đây */}
      {viewedProducts.length > 0 && (
        <section className="mb-5">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h2 className="h4 fw-bold mb-0">Bạn vừa xem gần đây</h2>
              <p className="text-secondary small mb-0">Tiếp tục tham khảo nhanh các sản phẩm vừa mở</p>
            </div>
            <Link to="/compare" className="text-decoration-none fw-semibold small">
              ⚖ So sánh ngay →
            </Link>
          </div>
          <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">
            {viewedProducts.map((product) => (
              <div className="col" key={product.id}>
                <Item
                  id={product.id}
                  src={product.image}
                  name={product.name}
                  description={product.description}
                  createdAt={product.createdAt}
                  category={product.category}
                  brand={product.brand}
                  price={product.price}
                  sponsored={product.sponsored}
                  views={product.views}
                  avgRating={product.avgRating}
                  reviewCount={product.reviewCount}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Khối Mô hình duy trì & Bản tin giữ chân người dùng */}
      <section className="row g-4 mb-2">
        <div className="col-12 col-lg-7">
          <div className="card h-100 bg-body-tertiary border-secondary-subtle">
            <div className="card-body p-4 d-flex flex-column">
              <span className="badge text-bg-info align-self-start mb-2">Vận hành & Duy trì bền vững</span>
              <h3 className="h5 fw-bold mb-2">Trang web duy trì và phát triển như thế nào?</h3>
              <p className="text-secondary small mb-3">
                Để cung cấp thông tin sản phẩm miễn phí và liên tục cập nhật cho người dùng, hệ thống áp dụng 3 nguồn lực duy trì minh bạch:
              </p>
              <div className="row g-2 small mb-4">
                <div className="col-md-4">
                  <div className="p-2 rounded bg-body-secondary h-100">
                    <div className="fw-semibold mb-1">1. Tiếp thị liên kết</div>
                    <div className="text-secondary">Gắn link mua chính hãng từ đối tác, không tăng giá người mua.</div>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="p-2 rounded bg-body-secondary h-100">
                    <div className="fw-semibold mb-1">2. Hợp tác thương hiệu</div>
                    <div className="text-secondary">Hiển thị nhãn “Đối tác” rõ ràng, giữ đánh giá độc lập.</div>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="p-2 rounded bg-body-secondary h-100">
                    <div className="fw-semibold mb-1">3. Cộng tác viên & Cộng đồng</div>
                    <div className="text-secondary">Phân quyền 3 cấp (Admin/CTV) cập nhật dữ liệu và đánh giá thật.</div>
                  </div>
                </div>
              </div>
              <div className="mt-auto">
                <Link to="/about" className="btn btn-outline-primary btn-sm">
                  Xem chi tiết mô hình duy trì & Đăng ký hợp tác →
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <div className="card h-100 bg-body-tertiary border-secondary-subtle">
            <div className="card-body p-4 d-flex flex-column justify-content-center">
              <span className="badge text-bg-success align-self-start mb-2">Bản tin hàng tuần</span>
              <h3 className="h5 fw-bold mb-2">Nhận thông báo sản phẩm mới</h3>
              <p className="text-secondary small mb-3">
                Để lại email để nhận tổng hợp sản phẩm nổi bật, bảng so sánh mới và bài đánh giá chi tiết mỗi tuần.
              </p>
              <form onSubmit={handleSubscribe} className="d-flex gap-2">
                <input
                  type="email"
                  className="form-control form-control-sm"
                  placeholder="ban@example.com"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  required
                />
                <button type="submit" className="btn btn-primary btn-sm text-nowrap" disabled={submittingNews}>
                  {submittingNews ? 'Đang gửi...' : 'Đăng ký'}
                </button>
              </form>
              {newsletterMsg && (
                <div className="small text-success mt-2 fw-semibold">{newsletterMsg}</div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

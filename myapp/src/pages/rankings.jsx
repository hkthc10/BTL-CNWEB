import { useContext, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { callGraphQL } from '../api';
import { AppContext } from '../context/AppContext';
import defaultImg from '../assets/DefaultImg.png';
import { formatImageSrc, formatPrice } from '../utils/roles';

const MEDALS = ['🥇', '🥈', '🥉'];

export default function Rankings() {
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [boardTab, setBoardTab] = useState('rated');
  const { isCompared, toggleCompare, showToast } = useContext(AppContext);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await callGraphQL(`
          query {
            products {
              id name image category brand price views clicks avgRating reviewCount sponsored
            }
            allReviews {
              id productId authorName rating comment createdAt
            }
          }
        `);
        if (!cancelled) {
          setProducts(data.products || []);
          setReviews(data.allReviews || []);
        }
      } catch (err) {
        if (!cancelled) showToast(err.message, 'danger');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [showToast]);

  const topRated = useMemo(
    () =>
      [...products]
        .sort(
          (a, b) =>
            (b.avgRating || 0) - (a.avgRating || 0) ||
            (b.reviewCount || 0) - (a.reviewCount || 0) ||
            (b.views || 0) - (a.views || 0)
        )
        .slice(0, 8),
    [products]
  );

  const topViewed = useMemo(
    () => [...products].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 8),
    [products]
  );

  const categoryStats = useMemo(() => {
    const map = {};
    products.forEach((p) => {
      const cat = p.category || 'Khác';
      if (!map[cat]) map[cat] = { name: cat, count: 0, views: 0, clicks: 0, totalPrice: 0 };
      map[cat].count += 1;
      map[cat].views += Number(p.views || 0);
      map[cat].clicks += Number(p.clicks || 0);
      map[cat].totalPrice += Number(p.price || 0);
    });
    return Object.values(map).sort((a, b) => b.views - a.views);
  }, [products]);

  const brandStats = useMemo(() => {
    const map = {};
    products.forEach((p) => {
      const brand = (p.brand || 'Khác').trim();
      if (!map[brand]) map[brand] = { name: brand, count: 0, views: 0, ratingSum: 0, ratedCount: 0 };
      map[brand].count += 1;
      map[brand].views += Number(p.views || 0);
      if (p.avgRating > 0) {
        map[brand].ratingSum += Number(p.avgRating);
        map[brand].ratedCount += 1;
      }
    });
    return Object.values(map)
      .map((b) => ({
        ...b,
        avgRating: b.ratedCount ? Math.round((b.ratingSum / b.ratedCount) * 10) / 10 : 0,
      }))
      .sort((a, b) => b.views - a.views);
  }, [products]);

  const topContributors = useMemo(() => {
    const map = {};
    reviews.forEach((r) => {
      const name = r.authorName || 'Ẩn danh';
      if (!map[name]) map[name] = { name, count: 0, ratingSum: 0, latestComment: r.comment };
      map[name].count += 1;
      map[name].ratingSum += Number(r.rating || 0);
    });
    return Object.values(map)
      .map((u) => ({
        ...u,
        avgGiven: u.count ? Math.round((u.ratingSum / u.count) * 10) / 10 : 0,
      }))
      .sort((a, b) => b.count - a.count || b.avgGiven - a.avgGiven)
      .slice(0, 6);
  }, [reviews]);

  const maxCatViews = Math.max(1, ...categoryStats.map((c) => c.views));
  const displayedProducts = boardTab === 'rated' ? topRated : topViewed;

  if (loading) {
    return (
      <div className="text-center py-5 text-secondary">
        <div className="spinner-border text-primary mb-3" role="status" />
        <p className="mb-0">Đang tổng hợp bảng xếp hạng...</p>
      </div>
    );
  }

  return (
    <div>
      <section className="hero-banner p-4 rounded-4 border border-secondary-subtle mb-4">
        <span className="badge text-bg-warning mb-2 px-3 py-2">Dữ liệu thời gian thực</span>
        <h1 className="h2 fw-bold mb-2">Bảng Xếp Hạng & Thống Kê Cộng Đồng</h1>
        <p className="text-secondary small mb-0">
          Tổng hợp tự động từ {products.length} sản phẩm và {reviews.length} đánh giá thực tế của người dùng trên toàn hệ thống.
        </p>
      </section>

      {/* Top sản phẩm */}
      <div className="card bg-body-tertiary border-secondary-subtle mb-5">
        <div className="card-header d-flex flex-wrap justify-content-between align-items-center gap-2">
          <span className="fw-bold">🏆 Bảng xếp hạng sản phẩm</span>
          <div className="btn-group btn-group-sm">
            <button
              type="button"
              className={`btn ${boardTab === 'rated' ? 'btn-primary' : 'btn-outline-secondary'}`}
              onClick={() => setBoardTab('rated')}
            >
              ★ Đánh giá cao nhất
            </button>
            <button
              type="button"
              className={`btn ${boardTab === 'viewed' ? 'btn-primary' : 'btn-outline-secondary'}`}
              onClick={() => setBoardTab('viewed')}
            >
              🔥 Xem nhiều nhất
            </button>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th style={{ width: 65 }} className="text-center">Hạng</th>
                <th>Sản phẩm</th>
                <th>Danh mục & Hãng</th>
                <th>Giá tham khảo</th>
                <th className="text-center">Đánh giá</th>
                <th className="text-center">Lượt xem</th>
                <th className="text-end">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {displayedProducts.map((p, idx) => (
                <tr key={p.id}>
                  <td className="text-center fw-bold fs-5">
                    {MEDALS[idx] || <span className="text-secondary small">#{idx + 1}</span>}
                  </td>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <img
                        src={formatImageSrc(p.image) || defaultImg}
                        alt={p.name}
                        className="rounded object-fit-cover border border-secondary-subtle"
                        style={{ width: 46, height: 46 }}
                      />
                      <div>
                        <Link to={`/itemDetail?id=${p.id}`} className="fw-semibold text-decoration-none">
                          {p.name}
                        </Link>
                        {p.sponsored && (
                          <span className="badge text-bg-warning ms-2">Đối tác</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="small">
                    <span className="badge text-bg-secondary me-1">{p.category}</span>
                    <span className="text-secondary">{p.brand}</span>
                  </td>
                  <td className="fw-semibold text-primary small text-nowrap">
                    {formatPrice(p.price)}
                  </td>
                  <td className="text-center text-warning fw-semibold small text-nowrap">
                    ★ {p.avgRating > 0 ? p.avgRating.toFixed(1) : 'Mới'} ({p.reviewCount})
                  </td>
                  <td className="text-center small text-secondary text-nowrap">
                    👁 {p.views}
                  </td>
                  <td className="text-end text-nowrap">
                    <button
                      type="button"
                      className={`btn btn-sm me-1 ${
                        isCompared(p.id) ? 'btn-secondary' : 'btn-outline-secondary'
                      }`}
                      onClick={() => toggleCompare(p.id)}
                      title="Thêm vào so sánh"
                    >
                      ⚖
                    </button>
                    <Link to={`/itemDetail?id=${p.id}`} className="btn btn-primary btn-sm">
                      Xem
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Phân tích Danh mục & Thương hiệu */}
      <div className="row g-4 mb-5">
        <div className="col-12 col-lg-6">
          <div className="card h-100 bg-body-tertiary border-secondary-subtle">
            <div className="card-header fw-bold">📊 Mức độ quan tâm theo Danh mục</div>
            <div className="card-body d-flex flex-column gap-3">
              {categoryStats.map((c) => {
                const pct = Math.round((c.views / maxCatViews) * 100);
                return (
                  <div key={c.name}>
                    <div className="d-flex justify-content-between align-items-center small mb-1">
                      <Link
                        to={`/products?category=${encodeURIComponent(c.name)}`}
                        className="fw-semibold text-decoration-none"
                      >
                        {c.name} ({c.count} SP)
                      </Link>
                      <span className="text-secondary">
                        👁 {c.views} lượt xem • TB {formatPrice(Math.round(c.totalPrice / c.count))}
                      </span>
                    </div>
                    <div className="progress" style={{ height: 9 }}>
                      <div className="progress-bar bg-primary" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="card h-100 bg-body-tertiary border-secondary-subtle">
            <div className="card-header fw-bold">🏢 Xếp hạng Thương hiệu nổi bật</div>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 small">
                <thead>
                  <tr>
                    <th>Thương hiệu</th>
                    <th className="text-center">Số SP</th>
                    <th className="text-center">Điểm TB</th>
                    <th className="text-end">Tổng lượt xem</th>
                  </tr>
                </thead>
                <tbody>
                  {brandStats.map((b) => (
                    <tr key={b.name}>
                      <td>
                        <Link
                          to={`/products?brand=${encodeURIComponent(b.name)}`}
                          className="fw-semibold text-decoration-none"
                        >
                          {b.name}
                        </Link>
                      </td>
                      <td className="text-center">{b.count}</td>
                      <td className="text-center text-warning fw-semibold">
                        ★ {b.avgRating > 0 ? b.avgRating.toFixed(1) : '—'}
                      </td>
                      <td className="text-end text-secondary">👁 {b.views}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Bảng vinh danh cộng đồng đánh giá */}
      <div className="card bg-body-tertiary border-secondary-subtle">
        <div className="card-header fw-bold">
          🌟 Thành viên đóng góp đánh giá tích cực nhất
        </div>
        <div className="card-body">
          <div className="row g-3">
            {topContributors.map((member, idx) => (
              <div className="col-12 col-md-6 col-lg-4" key={member.name}>
                <div className="p-3 rounded-3 bg-body-secondary border border-secondary-subtle h-100">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <div className="fw-bold">
                      {MEDALS[idx] ? `${MEDALS[idx]} ` : `#${idx + 1} `}
                      {member.name}
                    </div>
                    <span className="badge text-bg-primary">{member.count} đánh giá</span>
                  </div>
                  <div className="small text-warning mb-2">
                    Điểm chấm trung bình: ★ {member.avgGiven.toFixed(1)}
                  </div>
                  <p className="small text-secondary mb-0 fst-italic text-clamp-2">
                    “{member.latestComment}”
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

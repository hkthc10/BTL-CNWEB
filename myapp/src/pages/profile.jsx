import { useContext, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { callGraphQL } from '../api';
import { AppContext } from '../context/AppContext';
import Item from '../components/item';
import { formatDate, getRoleBadgeClass, getRoleLabel } from '../utils/roles';

export default function Profile() {
  const { user, favorites, recentIds, compareIds } = useContext(AppContext);
  const [products, setProducts] = useState([]);
  const [allReviews, setAllReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await callGraphQL(`
          query {
            products {
              id name image description createdAt category brand price sponsored views avgRating reviewCount
            }
            allReviews {
              id productId authorName rating comment createdAt
            }
          }
        `);
        if (!cancelled) {
          setProducts(data.products || []);
          setAllReviews(data.allReviews || []);
        }
      } catch {
        // Bỏ qua nếu lỗi mạng
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const myReviews = useMemo(() => {
    if (!user) return [];
    return allReviews.filter(
      (r) => (r.authorName || '').toLowerCase() === (user.name || '').toLowerCase()
    );
  }, [allReviews, user]);

  const favProducts = useMemo(
    () => products.filter((p) => favorites.includes(String(p.id))),
    [products, favorites]
  );

  const recentProducts = useMemo(
    () =>
      recentIds
        .map((id) => products.find((p) => String(p.id) === String(id)))
        .filter(Boolean)
        .slice(0, 4),
    [products, recentIds]
  );

  if (!user) {
    return (
      <div className="card bg-body-tertiary border-secondary-subtle text-center py-5">
        <div className="card-body">
          <h4 className="fw-bold mb-2">Bạn chưa đăng nhập</h4>
          <p className="text-secondary small mb-3">
            Đăng nhập để xem hồ sơ cá nhân, quản lý đánh giá và sản phẩm đã lưu.
          </p>
          <Link to="/signin" className="btn btn-primary btn-sm">
            Đăng nhập ngay
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Thông tin tài khoản */}
      <div className="card bg-body-tertiary border-secondary-subtle mb-4">
        <div className="card-body p-4">
          <div className="row align-items-center g-3">
            <div className="col-md-7">
              <div className="d-flex align-items-center gap-2 mb-2">
                <span className="badge text-bg-primary fs-6 px-3 py-2">
                  {user.name?.slice(0, 1).toUpperCase() || 'U'}
                </span>
                <div>
                  <h2 className="h4 fw-bold mb-0">{user.name}</h2>
                  <div className="text-secondary small">{user.email}</div>
                </div>
                <span className={`${getRoleBadgeClass(user.rank)} ms-2`}>
                  {getRoleLabel(user.rank)}
                </span>
              </div>
            </div>
            <div className="col-md-5">
              <div className="row g-2 text-center">
                <div className="col-4">
                  <div className="p-2 rounded bg-body-secondary">
                    <div className="fw-bold fs-5 text-danger">{favorites.length}</div>
                    <div className="small text-secondary">Yêu thích</div>
                  </div>
                </div>
                <div className="col-4">
                  <div className="p-2 rounded bg-body-secondary">
                    <div className="fw-bold fs-5 text-primary">{compareIds.length}</div>
                    <div className="small text-secondary">So sánh</div>
                  </div>
                </div>
                <div className="col-4">
                  <div className="p-2 rounded bg-body-secondary">
                    <div className="fw-bold fs-5 text-warning">{myReviews.length}</div>
                    <div className="small text-secondary">Đánh giá</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Đánh giá đã đóng góp */}
      <div className="card bg-body-tertiary border-secondary-subtle mb-4">
        <div className="card-header fw-bold">
          ★ Đánh giá bạn đã đóng góp ({myReviews.length})
        </div>
        <div className="card-body">
          {loading ? (
            <div className="text-secondary small">Đang tải...</div>
          ) : myReviews.length === 0 ? (
            <p className="text-secondary small mb-0">
              Bạn chưa viết đánh giá nào. Hãy mở chi tiết một sản phẩm và chia sẻ cảm nhận của bạn!
            </p>
          ) : (
            <div className="d-flex flex-column gap-2">
              {myReviews.map((rev) => {
                const prod = products.find((p) => String(p.id) === String(rev.productId));
                return (
                  <div
                    key={rev.id}
                    className="p-3 rounded bg-body-secondary border border-secondary-subtle"
                  >
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <Link
                        to={`/itemDetail?id=${rev.productId}`}
                        className="fw-semibold text-decoration-none small"
                      >
                        {prod ? prod.name : `Sản phẩm #${rev.productId}`}
                      </Link>
                      <span className="text-warning small">
                        {'★'.repeat(rev.rating)} • {formatDate(rev.createdAt)}
                      </span>
                    </div>
                    <p className="small mb-0">{rev.comment}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Sản phẩm yêu thích */}
      {favProducts.length > 0 && (
        <section className="mb-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h3 className="h5 fw-bold mb-0">♥ Sản phẩm bạn đã lưu</h3>
            <Link to="/favorites" className="small text-decoration-none">Xem tất cả →</Link>
          </div>
          <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">
            {favProducts.slice(0, 4).map((p) => (
              <div className="col" key={p.id}>
                <Item
                  id={p.id}
                  src={p.image}
                  name={p.name}
                  description={p.description}
                  createdAt={p.createdAt}
                  category={p.category}
                  brand={p.brand}
                  price={p.price}
                  sponsored={p.sponsored}
                  views={p.views}
                  avgRating={p.avgRating}
                  reviewCount={p.reviewCount}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Vừa xem gần đây */}
      {recentProducts.length > 0 && (
        <section>
          <h3 className="h5 fw-bold mb-3">🕒 Lịch sử vừa xem gần đây</h3>
          <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">
            {recentProducts.map((p) => (
              <div className="col" key={p.id}>
                <Item
                  id={p.id}
                  src={p.image}
                  name={p.name}
                  description={p.description}
                  createdAt={p.createdAt}
                  category={p.category}
                  brand={p.brand}
                  price={p.price}
                  sponsored={p.sponsored}
                  views={p.views}
                  avgRating={p.avgRating}
                  reviewCount={p.reviewCount}
                />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

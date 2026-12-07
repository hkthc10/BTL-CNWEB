import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { callGraphQL } from '../api';
import { AppContext } from '../context/AppContext';
import Item from '../components/item';
import defaultImg from '../assets/DefaultImg.png';
import { analyzeProductWithAI } from '../utils/aiAdvisor';
import {
  PRODUCT_CATEGORIES,
  canDeleteProduct,
  canManageProducts,
  formatDate,
  formatImageSrc,
  formatPrice,
  isAdmin,
  parseSpecs,
} from '../utils/roles';

export default function ItemDetail() {
  const [searchParams] = useSearchParams();
  const id = searchParams.get('id');
  const navigate = useNavigate();
  const { user, isFavorite, toggleFavorite, isCompared, toggleCompare, addRecentlyViewed, showToast } =
    useContext(AppContext);

  const [item, setItem] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [otherProducts, setOtherProducts] = useState([]);
  const [loadedId, setLoadedId] = useState(null);
  const loading = Boolean(id) && String(loadedId) !== String(id);

  // Chỉnh sửa nhanh
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editCategory, setEditCategory] = useState('Khác');
  const [editBrand, setEditBrand] = useState('');
  const [editPrice, setEditPrice] = useState(0);
  const [editSpecs, setEditSpecs] = useState('');
  const [editBuyUrl, setEditBuyUrl] = useState('');
  const [editSponsored, setEditSponsored] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form đánh giá
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const allowEdit = canManageProducts(user);
  const allowDelete = canDeleteProduct(user);

  const populateEditFields = (p) => {
    setEditName(p.name || '');
    setEditDesc(p.description || '');
    setEditCategory(p.category || 'Khác');
    setEditBrand(p.brand || '');
    setEditPrice(p.price || 0);
    setEditSpecs(p.specs || '');
    setEditBuyUrl(p.buyUrl || '');
    setEditSponsored(Boolean(p.sponsored));
  };

  useEffect(() => {
    if (!id) return;

    let cancelled = false;
    addRecentlyViewed(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    (async () => {
      try {
        await callGraphQL(
          `mutation RecordView($id: ID!) { recordProductView(id: $id) }`,
          { id }
        ).catch(() => {});

        const data = await callGraphQL(
          `query($id: ID!) {
            product(id: $id) {
              id
              name
              image
              description
              createdAt
              category
              brand
              price
              specs
              buyUrl
              sponsored
              views
              clicks
              avgRating
              reviewCount
            }
            reviews(productId: $id) {
              id
              authorName
              rating
              comment
              createdAt
            }
            products {
              id
              name
              image
              description
              createdAt
              category
              brand
              price
              sponsored
              views
              avgRating
              reviewCount
            }
          }`,
          { id }
        );
        if (cancelled) return;
        setIsEditing(false);
        setAiAnalysis(null);
        if (data.product) {
          setItem(data.product);
          populateEditFields(data.product);
        } else {
          setItem(null);
        }
        setReviews(data.reviews || []);
        const currentCat = data.product?.category || '';
        const allOthers = (data.products || []).filter((p) => String(p.id) !== String(id));
        const sameCategory = allOthers.filter((p) => p.category === currentCat);
        const diffCategory = allOthers.filter((p) => p.category !== currentCat);
        setOtherProducts([...sameCategory, ...diffCategory].slice(0, 4));
      } catch (err) {
        if (!cancelled) showToast(err.message, 'danger');
      } finally {
        if (!cancelled) setLoadedId(id);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id, addRecentlyViewed, showToast]);

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editName.trim()) {
      alert('Tên sản phẩm không được để trống');
      return;
    }
    setSaving(true);
    try {
      const data = await callGraphQL(
        `mutation EditProduct(
          $id: ID!, $name: String!, $description: String,
          $category: String, $brand: String, $price: Int,
          $specs: String, $buyUrl: String, $sponsored: Boolean
        ) {
          editProduct(
            id: $id, name: $name, description: $description,
            category: $category, brand: $brand, price: $price,
            specs: $specs, buyUrl: $buyUrl, sponsored: $sponsored
          ) {
            id name image description createdAt category brand price specs buyUrl sponsored views clicks avgRating reviewCount
          }
        }`,
        {
          id,
          name: editName.trim(),
          description: editDesc.trim(),
          category: editCategory,
          brand: editBrand.trim(),
          price: Number(editPrice) || 0,
          specs: editSpecs.trim(),
          buyUrl: editBuyUrl.trim(),
          sponsored: editSponsored,
        }
      );
      setItem(data.editProduct);
      setIsEditing(false);
      showToast('Đã cập nhật thông tin sản phẩm!', 'success');
    } catch (err) {
      showToast(err.message, 'danger');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa sản phẩm "${item?.name}"?`)) {
      return;
    }
    try {
      await callGraphQL(
        `mutation DelProduct($id: ID!) { delProduct(id: $id) }`,
        { id }
      );
      showToast('Đã xóa sản phẩm!', 'success');
      navigate('/products');
    } catch (err) {
      showToast(err.message, 'danger');
    }
  };

  const handlePartnerClick = async () => {
    if (!item?.buyUrl) return;
    try {
      const data = await callGraphQL(
        `mutation PartnerClick($id: ID!) { recordPartnerClick(id: $id) }`,
        { id: item.id }
      );
      setItem((prev) => (prev ? { ...prev, clicks: data.recordPartnerClick } : prev));
    } catch {
      // Vẫn mở liên kết đối tác
    }
    window.open(item.buyUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      showToast('Đã sao chép đường dẫn sản phẩm!', 'success');
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      showToast('Không thể tự động chép link, hãy sao chép trên thanh địa chỉ.', 'warning');
    }
  };

  const handleAnalyzeWithAI = async () => {
    if (!item || loadingAi) return;
    setLoadingAi(true);
    try {
      const res = await analyzeProductWithAI(item, reviews);
      setAiAnalysis(res);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoadingAi(false);
    }
  };

  const handleAddReview = async (e) => {
    e.preventDefault();
    const author = user?.name || reviewAuthor.trim();
    if (!author) {
      alert('Vui lòng nhập tên của bạn');
      return;
    }
    if (!reviewComment.trim()) {
      alert('Vui lòng nhập nội dung đánh giá');
      return;
    }
    setSubmittingReview(true);
    try {
      const data = await callGraphQL(
        `mutation AddReview($productId: ID!, $authorName: String, $rating: Int!, $comment: String!) {
          addReview(productId: $productId, authorName: $authorName, rating: $rating, comment: $comment) {
            id authorName rating comment createdAt
          }
        }`,
        {
          productId: id,
          authorName: author,
          rating: reviewRating,
          comment: reviewComment.trim(),
        }
      );
      const nextReviews = [data.addReview, ...reviews];
      setReviews(nextReviews);
      const avg =
        Math.round(
          (nextReviews.reduce((s, r) => s + Number(r.rating), 0) / nextReviews.length) * 10
        ) / 10;
      setItem((prev) =>
        prev ? { ...prev, avgRating: avg, reviewCount: nextReviews.length } : prev
      );
      setReviewComment('');
      if (!user) setReviewAuthor('');
      showToast('Cảm ơn bạn đã gửi đánh giá!', 'success');
    } catch (err) {
      showToast(err.message, 'danger');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Xóa đánh giá này?')) return;
    try {
      await callGraphQL(
        `mutation DelReview($id: ID!) { delReview(id: $id) }`,
        { id: reviewId }
      );
      const nextReviews = reviews.filter((r) => String(r.id) !== String(reviewId));
      setReviews(nextReviews);
      const avg = nextReviews.length
        ? Math.round(
            (nextReviews.reduce((s, r) => s + Number(r.rating), 0) / nextReviews.length) * 10
          ) / 10
        : 0;
      setItem((prev) =>
        prev ? { ...prev, avgRating: avg, reviewCount: nextReviews.length } : prev
      );
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5 text-secondary">
        <div className="spinner-border text-primary mb-3" role="status" />
        <p className="mb-0">Đang tải thông tin sản phẩm...</p>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="card bg-body-tertiary border-secondary-subtle text-center py-5">
        <div className="card-body">
          <p className="text-danger fs-5 mb-3">Không tìm thấy sản phẩm.</p>
          <button className="btn btn-outline-secondary btn-sm" onClick={() => navigate('/products')}>
            ← Quay lại danh mục
          </button>
        </div>
      </div>
    );
  }

  const specsList = parseSpecs(item.specs);
  const fav = isFavorite(item.id);
  const cmp = isCompared(item.id);

  return (
    <div>
      {/* Breadcrumb */}
      <nav aria-label="breadcrumb" className="mb-4">
        <ol className="breadcrumb mb-0 small">
          <li className="breadcrumb-item">
            <Link to="/" className="text-decoration-none">Trang chủ</Link>
          </li>
          <li className="breadcrumb-item">
            <Link to="/products" className="text-decoration-none">Sản phẩm</Link>
          </li>
          {item.category && (
            <li className="breadcrumb-item">
              <Link
                to={`/products?category=${encodeURIComponent(item.category)}`}
                className="text-decoration-none"
              >
                {item.category}
              </Link>
            </li>
          )}
          <li className="breadcrumb-item active" aria-current="page">
            {item.name}
          </li>
        </ol>
      </nav>

      {/* Thông tin chi tiết */}
      <div className="card bg-body-tertiary border-secondary-subtle mb-4">
        <div className="card-body p-4">
          <div className="row g-4 align-items-start">
            <div className="col-12 col-md-5">
              <div className="ratio ratio-4x3 rounded-3 overflow-hidden bg-body-secondary border border-secondary-subtle">
                <img
                  src={formatImageSrc(item.image) || defaultImg}
                  alt={item.name}
                  className="w-100 h-100 object-fit-cover"
                />
              </div>
              <div className="d-flex justify-content-between align-items-center text-secondary small mt-2 px-1">
                <span>👁 {item.views} lượt xem</span>
                <span>★ {item.avgRating > 0 ? item.avgRating.toFixed(1) : 'Chưa có'} ({item.reviewCount} đánh giá)</span>
              </div>
            </div>

            <div className="col-12 col-md-7">
              {isEditing ? (
                <form onSubmit={handleSaveEdit}>
                  <h4 className="fw-bold mb-3">Chỉnh sửa thông tin sản phẩm</h4>
                  <div className="row g-2 mb-3">
                    <div className="col-md-6">
                      <label className="form-label">Tên sản phẩm</label>
                      <input
                        type="text"
                        className="form-control"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Danh mục</label>
                      <select
                        className="form-select"
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.target.value)}
                      >
                        {PRODUCT_CATEGORIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Thương hiệu</label>
                      <input
                        type="text"
                        className="form-control"
                        value={editBrand}
                        onChange={(e) => setEditBrand(e.target.value)}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Giá tham khảo (VNĐ)</label>
                      <input
                        type="number"
                        min="0"
                        className="form-control"
                        value={editPrice}
                        onChange={(e) => setEditPrice(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Mô tả sản phẩm</label>
                    <textarea
                      className="form-control"
                      rows={3}
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Thông số kỹ thuật (mỗi dòng dạng Tên: Giá trị)</label>
                    <textarea
                      className="form-control"
                      rows={4}
                      value={editSpecs}
                      onChange={(e) => setEditSpecs(e.target.value)}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Liên kết đối tác / Nơi mua (Affiliate)</label>
                    <input
                      type="url"
                      className="form-control"
                      value={editBuyUrl}
                      onChange={(e) => setEditBuyUrl(e.target.value)}
                      placeholder="https://..."
                    />
                  </div>
                  <div className="form-check mb-3">
                    <input
                      id="edit-sponsored"
                      type="checkbox"
                      className="form-check-input"
                      checked={editSponsored}
                      onChange={(e) => setEditSponsored(e.target.checked)}
                    />
                    <label htmlFor="edit-sponsored" className="form-check-label">
                      Đánh dấu sản phẩm hợp tác / tài trợ
                    </label>
                  </div>
                  <div className="d-flex gap-2">
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                      {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => {
                        setIsEditing(false);
                        populateEditFields(item);
                      }}
                    >
                      Hủy
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                    <span className="badge text-bg-secondary">{item.category}</span>
                    {item.brand && <span className="badge text-bg-info">{item.brand}</span>}
                    {item.sponsored && <span className="badge text-bg-warning">Hợp tác đối tác</span>}
                    {formatDate(item.createdAt) && (
                      <span className="text-secondary small ms-auto">
                        Ngày đăng: {formatDate(item.createdAt)}
                      </span>
                    )}
                  </div>

                  <h1 className="h2 fw-bold mb-2">{item.name}</h1>
                  <div className="fs-3 fw-bold text-primary mb-3">{formatPrice(item.price)}</div>

                  <div className="mb-4">
                    <h6 className="text-uppercase text-secondary small fw-semibold mb-2">
                      Tổng quan sản phẩm
                    </h6>
                    <p className="mb-0 lh-lg" style={{ whiteSpace: 'pre-line' }}>
                      {item.description || 'Chưa có thông tin mô tả cho sản phẩm này.'}
                    </p>
                  </div>

                  {/* Hành động tương tác & Tiếp thị liên kết */}
                  <div className="d-flex flex-wrap gap-2 mb-3">
                    {item.buyUrl && (
                      <button type="button" className="btn btn-primary" onClick={handlePartnerClick}>
                        ↗ Xem nơi bán chính hãng
                      </button>
                    )}
                    <button
                      type="button"
                      className={`btn ${fav ? 'btn-danger' : 'btn-outline-danger'}`}
                      onClick={() => toggleFavorite(item.id)}
                    >
                      {fav ? '♥ Đã lưu yêu thích' : '♡ Lưu yêu thích'}
                    </button>
                    <button
                      type="button"
                      className={`btn ${cmp ? 'btn-secondary' : 'btn-outline-secondary'}`}
                      onClick={() => toggleCompare(item.id)}
                    >
                      {cmp ? '✓ Đang so sánh' : '⚖ Thêm so sánh'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={handleCopyShare}
                    >
                      {copiedLink ? '✓ Đã chép link' : '🔗 Chia sẻ'}
                    </button>
                  </div>

                  {item.buyUrl && (
                    <p className="text-secondary small mb-3">
                      * Liên kết đối tác minh bạch giúp duy trì trang web hoạt động miễn phí mà không ảnh hưởng tới giá của bạn.
                    </p>
                  )}

                  {(allowEdit || allowDelete) && (
                    <div className="d-flex flex-wrap gap-2 pt-3 border-top border-secondary-subtle">
                      {allowEdit && (
                        <button
                          className="btn btn-outline-warning btn-sm"
                          onClick={() => setIsEditing(true)}
                        >
                          Chỉnh sửa thông tin
                        </button>
                      )}
                      {allowDelete && (
                        <button className="btn btn-outline-danger btn-sm" onClick={handleDelete}>
                          Xóa sản phẩm
                        </button>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* AI Phân tích nhanh sản phẩm */}
      <div className="card bg-body-tertiary border-primary border-opacity-50 mb-4">
        <div className="card-body d-flex flex-column gap-2">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div className="fw-semibold d-flex align-items-center gap-2">
              <span>✨ AI Phân tích & Nhận định nhanh</span>
              {aiAnalysis?.provider && (
                <span className="badge text-bg-primary">{aiAnalysis.provider}</span>
              )}
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleAnalyzeWithAI}
              disabled={loadingAi}
            >
              {loadingAi
                ? 'Đang phân tích...'
                : aiAnalysis
                ? '↻ Phân tích lại'
                : '✨ Phân tích sản phẩm này'}
            </button>
          </div>
          {aiAnalysis ? (
            <div className="small lh-lg pt-1" style={{ whiteSpace: 'pre-line' }}>
              {aiAnalysis.text}
            </div>
          ) : (
            <p className="text-secondary small mb-0">
              Bấm nút bên phải để AI tóm tắt điểm mạnh, đối tượng phù hợp và lưu ý trước khi chọn mua dựa trên thông số & đánh giá cộng đồng.
            </p>
          )}
        </div>
      </div>

      {/* Bảng thông số kỹ thuật */}
      {specsList.length > 0 && (
        <div className="card bg-body-tertiary border-secondary-subtle mb-4">
          <div className="card-header fw-semibold">Thông số kỹ thuật nổi bật</div>
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <tbody>
                {specsList.map((spec, idx) => (
                  <tr key={idx}>
                    <th className="text-secondary fw-semibold" style={{ width: '32%' }}>
                      {spec.label}
                    </th>
                    <td>{spec.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Đánh giá & Bình luận cộng đồng */}
      <div className="card bg-body-tertiary border-secondary-subtle mb-5">
        <div className="card-header d-flex justify-content-between align-items-center">
          <span className="fw-semibold">
            Đánh giá từ cộng đồng ({reviews.length})
          </span>
          <span className="text-warning fw-semibold small">
            ★ {item.avgRating > 0 ? `${item.avgRating.toFixed(1)} / 5` : 'Chưa có đánh giá'}
          </span>
        </div>
        <div className="card-body">
          {/* Tổng quan phân bố 1-5 sao */}
          {reviews.length > 0 && (
            <div className="row g-3 align-items-center mb-4 pb-4 border-bottom border-secondary-subtle">
              <div className="col-sm-4 text-center">
                <div className="display-5 fw-bold text-warning lh-1">
                  {item.avgRating > 0 ? item.avgRating.toFixed(1) : '0.0'}
                </div>
                <div className="text-warning my-1">
                  {'★'.repeat(Math.round(item.avgRating || 0))}
                  {'☆'.repeat(5 - Math.round(item.avgRating || 0))}
                </div>
                <div className="text-secondary small">{reviews.length} lượt đánh giá</div>
              </div>
              <div className="col-sm-8">
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = reviews.filter((r) => Number(r.rating) === star).length;
                  const pct = reviews.length ? Math.round((count / reviews.length) * 100) : 0;
                  return (
                    <div key={star} className="d-flex align-items-center gap-2 mb-1 small">
                      <span className="text-nowrap text-secondary" style={{ width: 34 }}>
                        {star} ★
                      </span>
                      <div className="progress flex-grow-1" style={{ height: 8 }}>
                        <div
                          className="progress-bar bg-warning"
                          role="progressbar"
                          style={{ width: `${pct}%` }}
                          aria-valuenow={pct}
                          aria-valuemin={0}
                          aria-valuemax={100}
                        />
                      </div>
                      <span className="text-secondary text-end" style={{ width: 36 }}>
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <form onSubmit={handleAddReview} className="mb-4 pb-4 border-bottom border-secondary-subtle">
            <div className="row g-3">
              {!user && (
                <div className="col-md-5">
                  <label className="form-label small">Tên của bạn</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Nhập tên hiển thị..."
                    value={reviewAuthor}
                    onChange={(e) => setReviewAuthor(e.target.value)}
                    required
                  />
                </div>
              )}
              <div className={user ? 'col-12' : 'col-md-7'}>
                <label className="form-label small d-block">Chấm điểm sản phẩm</label>
                <div className="d-flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className={`btn btn-sm ${
                        star <= reviewRating ? 'btn-warning' : 'btn-outline-secondary'
                      }`}
                      onClick={() => setReviewRating(star)}
                    >
                      ★ {star}
                    </button>
                  ))}
                </div>
              </div>
              <div className="col-12">
                <label className="form-label small">Nhận xét thực tế</label>
                <textarea
                  className="form-control form-control-sm"
                  rows={2}
                  placeholder="Chia sẻ ưu/nhược điểm hoặc trải nghiệm sử dụng sản phẩm này..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  required
                />
              </div>
              <div className="col-12">
                <button type="submit" className="btn btn-primary btn-sm" disabled={submittingReview}>
                  {submittingReview ? 'Đang gửi...' : 'Gửi đánh giá'}
                </button>
              </div>
            </div>
          </form>

          {reviews.length === 0 ? (
            <p className="text-secondary small mb-0 text-center py-2">
              Chưa có nhận xét nào. Hãy là người đầu tiên đánh giá sản phẩm này!
            </p>
          ) : (
            <div className="d-flex flex-column gap-3">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-3 rounded-3 bg-body-secondary border border-secondary-subtle"
                >
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <div className="d-flex align-items-center gap-2">
                      <strong className="small">{rev.authorName}</strong>
                      <span className="text-warning small">{'★'.repeat(rev.rating)}</span>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      <span className="text-secondary" style={{ fontSize: '0.78rem' }}>
                        {formatDate(rev.createdAt)}
                      </span>
                      {isAdmin(user) && (
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm py-0 px-2"
                          onClick={() => handleDeleteReview(rev.id)}
                        >
                          Xóa
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="mb-0 small">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Sản phẩm khác */}
      {otherProducts.length > 0 && (
        <section>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="h5 fw-bold mb-0">Sản phẩm khác có thể bạn quan tâm</h2>
            <Link to="/products" className="text-decoration-none small fw-semibold">
              Xem tất cả →
            </Link>
          </div>
          <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">
            {otherProducts.map((p) => (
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

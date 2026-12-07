import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import defaultImg from '../assets/DefaultImg.png';
import { AppContext } from '../context/AppContext';
import { formatDate, formatImageSrc, formatPrice } from '../utils/roles';

export default function Item({
  id,
  src,
  name,
  description,
  createdAt,
  category,
  brand,
  price,
  sponsored,
  views = 0,
  avgRating = 0,
  reviewCount = 0,
}) {
  const navigate = useNavigate();
  const { isFavorite, toggleFavorite, isCompared, toggleCompare } = useContext(AppContext);
  const imgSrc = formatImageSrc(src) || defaultImg;
  const postedDate = formatDate(createdAt);
  const fav = isFavorite(id);
  const cmp = isCompared(id);

  const handleFavClick = (e) => {
    e.stopPropagation();
    toggleFavorite(id);
  };

  const handleCompareClick = (e) => {
    e.stopPropagation();
    toggleCompare(id);
  };

  return (
    <div
      className="card h-100 bg-body-tertiary border-secondary-subtle overflow-hidden product-card"
      onClick={() => navigate(`/itemDetail?id=${id}`)}
    >
      <div className="position-relative ratio ratio-4x3 bg-body-secondary overflow-hidden">
        <img src={imgSrc} alt={name || 'Sản phẩm'} className="w-100 h-100" loading="lazy" />

        <div className="position-absolute top-0 start-0 p-2 d-flex flex-wrap gap-1" style={{ pointerEvents: 'none' }}>
          {category && <span className="badge text-bg-dark bg-opacity-75">{category}</span>}
          {sponsored && <span className="badge text-bg-warning">Đối tác</span>}
        </div>

        <div className="position-absolute top-0 end-0 p-2 d-flex gap-1">
          <button
            type="button"
            className={`btn btn-sm ${fav ? 'btn-danger' : 'btn-dark bg-opacity-75 text-white border-0'}`}
            onClick={handleFavClick}
            title={fav ? 'Bỏ khỏi yêu thích' : 'Lưu vào yêu thích'}
            aria-label="Yêu thích"
          >
            {fav ? '♥' : '♡'}
          </button>
          <button
            type="button"
            className={`btn btn-sm ${cmp ? 'btn-primary' : 'btn-dark bg-opacity-75 text-white border-0'}`}
            onClick={handleCompareClick}
            title={cmp ? 'Bỏ khỏi so sánh' : 'Thêm vào so sánh'}
            aria-label="So sánh"
          >
            ⚖
          </button>
        </div>
      </div>

      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between align-items-center gap-2 mb-1">
          <span className="text-secondary small text-truncate">{brand || 'Chính hãng'}</span>
          <span className="small text-warning fw-semibold text-nowrap">
            ★ {avgRating > 0 ? avgRating.toFixed(1) : 'Mới'}
            {reviewCount > 0 ? ` (${reviewCount})` : ''}
          </span>
        </div>

        <h5 className="card-title text-truncate mb-1" title={name}>
          {name}
        </h5>

        <div className="fw-bold text-primary mb-2">{formatPrice(price)}</div>

        <p className="card-text text-secondary small text-clamp-2 mb-2">
          {description || 'Chưa có mô tả cho sản phẩm này.'}
        </p>

        <div className="mt-auto d-flex justify-content-between align-items-center text-secondary" style={{ fontSize: '0.78rem' }}>
          <span>👁 {views} lượt xem</span>
          {postedDate && <span>{postedDate}</span>}
        </div>
      </div>

      <div className="card-footer bg-transparent border-top border-secondary-subtle d-flex justify-content-between align-items-center small text-primary fw-semibold">
        <span>Xem chi tiết & thông số</span>
        <span>→</span>
      </div>
    </div>
  );
}

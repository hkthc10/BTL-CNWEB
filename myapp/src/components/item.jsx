import { useNavigate } from 'react-router-dom';
import defaultImg from '../assets/DefaultImg.png';
import { formatDate, formatImageSrc } from '../utils/roles';

export default function Item({ id, src, name, description, createdAt }) {
  const navigate = useNavigate();
  const imgSrc = formatImageSrc(src) || defaultImg;
  const postedDate = formatDate(createdAt);

  return (
    <div
      className="card h-100 bg-body-tertiary border-secondary-subtle overflow-hidden product-card"
      onClick={() => navigate(`/itemDetail?id=${id}`)}
    >
      <div className="ratio ratio-4x3 bg-body-secondary overflow-hidden">
        <img src={imgSrc} alt={name || 'Sản phẩm'} className="w-100 h-100" loading="lazy" />
      </div>
      <div className="card-body d-flex flex-column">
        <h5 className="card-title text-truncate mb-1">{name}</h5>
        {postedDate && (
          <div className="text-secondary small mb-2">Ngày đăng: {postedDate}</div>
        )}
        <p className="card-text text-secondary small text-clamp-2 mb-0">
          {description || 'Chưa có mô tả cho sản phẩm này.'}
        </p>
      </div>
      <div className="card-footer bg-transparent border-top border-secondary-subtle d-flex justify-content-between align-items-center small text-primary fw-semibold">
        <span>Xem thông tin</span>
        <span>→</span>
      </div>
    </div>
  );
}

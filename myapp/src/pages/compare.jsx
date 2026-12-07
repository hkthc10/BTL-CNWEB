import { useContext, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { callGraphQL } from '../api';
import { AppContext } from '../context/AppContext';
import defaultImg from '../assets/DefaultImg.png';
import { formatImageSrc, formatPrice, parseSpecs } from '../utils/roles';

export default function Compare() {
  const { compareIds, toggleCompare, clearCompare } = useContext(AppContext);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedToAdd, setSelectedToAdd] = useState('');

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
              category
              brand
              price
              specs
              views
              avgRating
              reviewCount
            }
          }
        `);
        if (!cancelled) setProducts(data.products || []);
      } catch (err) {
        if (!cancelled) alert(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const comparedProducts = useMemo(
    () =>
      compareIds
        .map((cid) => products.find((p) => String(p.id) === String(cid)))
        .filter(Boolean),
    [compareIds, products]
  );

  const availableProducts = useMemo(
    () => products.filter((p) => !compareIds.includes(String(p.id))),
    [products, compareIds]
  );

  const allSpecLabels = useMemo(() => {
    const labels = [];
    const seen = new Set();
    comparedProducts.forEach((p) => {
      parseSpecs(p.specs).forEach((s) => {
        if (!seen.has(s.label)) {
          seen.add(s.label);
          labels.push(s.label);
        }
      });
    });
    return labels;
  }, [comparedProducts]);

  const getSpecValue = (product, label) => {
    const found = parseSpecs(product.specs).find((s) => s.label === label);
    return found ? found.value : '—';
  };

  const positivePrices = comparedProducts.map((p) => Number(p.price || 0)).filter((v) => v > 0);
  const lowestPrice = positivePrices.length >= 2 ? Math.min(...positivePrices) : null;
  const ratings = comparedProducts.map((p) => Number(p.avgRating || 0)).filter((v) => v > 0);
  const highestRating = ratings.length >= 2 ? Math.max(...ratings) : null;

  const handleQuickAdd = (e) => {
    e.preventDefault();
    if (!selectedToAdd) return;
    toggleCompare(selectedToAdd);
    setSelectedToAdd('');
  };

  if (loading) {
    return (
      <div className="text-center py-5 text-secondary">
        <div className="spinner-border text-primary mb-3" role="status" />
        <p className="mb-0">Đang tải dữ liệu so sánh...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="h3 fw-bold mb-1">So sánh sản phẩm ({comparedProducts.length}/3)</h2>
          <p className="text-secondary small mb-0">
            Đặt tối đa 3 sản phẩm cạnh nhau để đối chiếu giá tham khảo, điểm đánh giá và thông số kỹ thuật.
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          {comparedProducts.length < 3 && availableProducts.length > 0 && (
            <form onSubmit={handleQuickAdd} className="d-flex gap-2">
              <select
                className="form-select form-select-sm"
                value={selectedToAdd}
                onChange={(e) => setSelectedToAdd(e.target.value)}
                aria-label="Chọn sản phẩm để so sánh"
              >
                <option value="">+ Chọn sản phẩm thêm vào...</option>
                {availableProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <button type="submit" className="btn btn-primary btn-sm text-nowrap" disabled={!selectedToAdd}>
                Thêm
              </button>
            </form>
          )}
          {comparedProducts.length > 0 && (
            <button type="button" className="btn btn-outline-danger btn-sm" onClick={clearCompare}>
              Xóa tất cả
            </button>
          )}
        </div>
      </div>

      {comparedProducts.length === 0 ? (
        <div className="card bg-body-tertiary border-secondary-subtle text-center py-5">
          <div className="card-body">
            <h5 className="mb-2">Chưa có sản phẩm nào trong bảng so sánh</h5>
            <p className="text-secondary small mb-3">
              Hãy chọn sản phẩm từ hộp chọn phía trên hoặc bấm nút ⚖ trên bất kỳ thẻ sản phẩm nào.
            </p>
            <Link to="/products" className="btn btn-primary btn-sm">
              Khám phá danh mục sản phẩm →
            </Link>
          </div>
        </div>
      ) : (
        <div className="card bg-body-tertiary border-secondary-subtle overflow-hidden">
          <div className="table-responsive">
            <table className="table table-bordered align-middle mb-0">
              <thead>
                <tr>
                  <th style={{ width: 180 }}>Tiêu chí</th>
                  {comparedProducts.map((p) => (
                    <th key={p.id} className="text-center" style={{ minWidth: 220 }}>
                      <div className="mb-2">
                        <img
                          src={formatImageSrc(p.image) || defaultImg}
                          alt={p.name}
                          className="rounded border border-secondary-subtle object-fit-cover"
                          style={{ width: 140, height: 105 }}
                        />
                      </div>
                      <Link
                        to={`/itemDetail?id=${p.id}`}
                        className="fw-bold text-decoration-none d-block mb-2"
                      >
                        {p.name}
                      </Link>
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm py-0"
                        onClick={() => toggleCompare(p.id)}
                      >
                        Gỡ bỏ
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th className="text-secondary">Giá tham khảo</th>
                  {comparedProducts.map((p) => (
                    <td key={p.id} className="fw-bold text-primary text-center">
                      <div>{formatPrice(p.price)}</div>
                      {lowestPrice !== null && Number(p.price) === lowestPrice && (
                        <span className="badge text-bg-success mt-1">Giá tốt nhất</span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th className="text-secondary">Danh mục</th>
                  {comparedProducts.map((p) => (
                    <td key={p.id} className="text-center">
                      <span className="badge text-bg-secondary">{p.category}</span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th className="text-secondary">Thương hiệu</th>
                  {comparedProducts.map((p) => (
                    <td key={p.id} className="text-center">{p.brand || '—'}</td>
                  ))}
                </tr>
                <tr>
                  <th className="text-secondary">Đánh giá cộng đồng</th>
                  {comparedProducts.map((p) => (
                    <td key={p.id} className="text-center text-warning fw-semibold">
                      <div>
                        ★ {p.avgRating > 0 ? p.avgRating.toFixed(1) : 'Chưa có'} ({p.reviewCount})
                      </div>
                      {highestRating !== null && Number(p.avgRating) === highestRating && (
                        <span className="badge text-bg-warning mt-1">Đánh giá cao nhất</span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th className="text-secondary">Lượt xem</th>
                  {comparedProducts.map((p) => (
                    <td key={p.id} className="text-center">👁 {p.views}</td>
                  ))}
                </tr>
                {allSpecLabels.map((label) => (
                  <tr key={label}>
                    <th className="text-secondary">{label}</th>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="small text-center">
                        {getSpecValue(p, label)}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <th className="text-secondary">Mô tả nhanh</th>
                  {comparedProducts.map((p) => (
                    <td key={p.id} className="small text-secondary">
                      {p.description || '—'}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

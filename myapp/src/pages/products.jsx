import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useContext, useEffect, useState } from 'react';
import { callGraphQL } from '../api';
import Item from '../components/item';
import defaultImg from '../assets/DefaultImg.png';
import { AppContext } from '../context/AppContext';
import {
  PRODUCT_CATEGORIES,
  canManageProducts,
  formatImageSrc,
  formatPrice,
} from '../utils/roles';

const ITEMS_PER_PAGE = 8;

const PRICE_RANGES = [
  { id: 'all', label: 'Tất cả mức giá', min: 0, max: Infinity },
  { id: 'under-2m', label: 'Dưới 2 triệu', min: 0, max: 2_000_000 },
  { id: '2m-5m', label: '2 – 5 triệu', min: 2_000_000, max: 5_000_000 },
  { id: '5m-15m', label: '5 – 15 triệu', min: 5_000_000, max: 15_000_000 },
  { id: 'over-15m', label: 'Trên 15 triệu', min: 15_000_000, max: Infinity },
];

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const search = searchParams.get('q') || '';
  const selectedCategory = searchParams.get('category') || 'Tất cả';
  const selectedBrand = searchParams.get('brand') || 'Tất cả';
  const [priceRange, setPriceRange] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const { user, showToast, isFavorite, toggleFavorite, isCompared, toggleCompare } =
    useContext(AppContext);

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
              sponsored
              views
              avgRating
              reviewCount
            }
          }
        `);
        if (!cancelled) setProducts(data.products || []);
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

  const brandSet = new Set();
  products.forEach((p) => {
    if (p.brand && p.brand.trim()) brandSet.add(p.brand.trim());
  });
  const brands = ['Tất cả', ...Array.from(brandSet).sort((a, b) => a.localeCompare(b, 'vi'))];

  const syncParams = (nextQ, nextCategory, nextBrand) => {
    const params = {};
    if (nextQ.trim()) params.q = nextQ;
    if (nextCategory && nextCategory !== 'Tất cả') params.category = nextCategory;
    if (nextBrand && nextBrand !== 'Tất cả') params.brand = nextBrand;
    setSearchParams(params, { replace: true });
  };

  const keyword = search.trim().toLowerCase();
  const activePrice = PRICE_RANGES.find((r) => r.id === priceRange) || PRICE_RANGES[0];
  let filteredAndSorted = [...products];

  if (selectedCategory !== 'Tất cả') {
    filteredAndSorted = filteredAndSorted.filter((p) => (p.category || 'Khác') === selectedCategory);
  }

  if (selectedBrand !== 'Tất cả') {
    filteredAndSorted = filteredAndSorted.filter((p) => (p.brand || '') === selectedBrand);
  }

  if (activePrice.id !== 'all') {
    filteredAndSorted = filteredAndSorted.filter((p) => {
      const pr = Number(p.price || 0);
      return pr >= activePrice.min && pr <= activePrice.max;
    });
  }

  if (keyword) {
    filteredAndSorted = filteredAndSorted.filter(
      (p) =>
        (p.name || '').toLowerCase().includes(keyword) ||
        (p.description || '').toLowerCase().includes(keyword) ||
        (p.brand || '').toLowerCase().includes(keyword) ||
        (p.category || '').toLowerCase().includes(keyword)
    );
  }

  if (sortBy === 'newest') {
    filteredAndSorted.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  } else if (sortBy === 'views') {
    filteredAndSorted.sort((a, b) => (b.views || 0) - (a.views || 0));
  } else if (sortBy === 'rating') {
    filteredAndSorted.sort((a, b) => (b.avgRating || 0) - (a.avgRating || 0));
  } else if (sortBy === 'price-asc') {
    filteredAndSorted.sort((a, b) => (a.price || 0) - (b.price || 0));
  } else if (sortBy === 'price-desc') {
    filteredAndSorted.sort((a, b) => (b.price || 0) - (a.price || 0));
  } else if (sortBy === 'name-asc') {
    filteredAndSorted.sort((a, b) => (a.name || '').localeCompare(b.name || '', 'vi'));
  }

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedProducts = filteredAndSorted.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handleSearchChange = (value) => {
    setCurrentPage(1);
    syncParams(value, selectedCategory, selectedBrand);
  };

  const handleCategoryChange = (cat) => {
    setCurrentPage(1);
    syncParams(search, cat, selectedBrand);
  };

  const handleBrandChange = (brand) => {
    setCurrentPage(1);
    syncParams(search, selectedCategory, brand);
  };

  const handleResetFilters = () => {
    setPriceRange('all');
    setSortBy('newest');
    setCurrentPage(1);
    setSearchParams({}, { replace: true });
  };

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hasActiveFilter =
    Boolean(search.trim()) ||
    selectedCategory !== 'Tất cả' ||
    selectedBrand !== 'Tất cả' ||
    priceRange !== 'all';

  const allCategories = ['Tất cả', ...PRODUCT_CATEGORIES];

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
        <div className="d-flex align-items-center gap-2">
          <h2 className="h3 fw-bold mb-0">Danh mục sản phẩm</h2>
          <span className="badge rounded-pill text-bg-secondary">{filteredAndSorted.length}</span>
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2">
          <input
            type="search"
            className="form-control form-control-sm"
            style={{ minWidth: 210 }}
            placeholder="Tìm tên, thương hiệu, mô tả..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
          <select
            className="form-select form-select-sm w-auto"
            value={priceRange}
            onChange={(e) => {
              setPriceRange(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Lọc theo khoảng giá"
          >
            {PRICE_RANGES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
          <select
            className="form-select form-select-sm w-auto"
            value={selectedBrand}
            onChange={(e) => handleBrandChange(e.target.value)}
            aria-label="Lọc theo thương hiệu"
          >
            {brands.map((b) => (
              <option key={b} value={b}>
                {b === 'Tất cả' ? 'Tất cả thương hiệu' : b}
              </option>
            ))}
          </select>
          <select
            className="form-select form-select-sm w-auto"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Sắp xếp sản phẩm"
          >
            <option value="newest">Mới nhất</option>
            <option value="views">Xem nhiều nhất</option>
            <option value="rating">Đánh giá cao nhất</option>
            <option value="price-asc">Giá thấp → cao</option>
            <option value="price-desc">Giá cao → thấp</option>
            <option value="name-asc">Tên A → Z</option>
          </select>

          <div className="btn-group btn-group-sm" role="group" aria-label="Chế độ hiển thị">
            <button
              type="button"
              className={`btn ${viewMode === 'grid' ? 'btn-primary' : 'btn-outline-secondary'}`}
              onClick={() => setViewMode('grid')}
              title="Xem dạng lưới"
            >
              ▦
            </button>
            <button
              type="button"
              className={`btn ${viewMode === 'list' ? 'btn-primary' : 'btn-outline-secondary'}`}
              onClick={() => setViewMode('list')}
              title="Xem dạng danh sách"
            >
              ☰
            </button>
          </div>

          {canManageProducts(user) && (
            <Link to="/admin" className="btn btn-primary btn-sm text-nowrap">
              + Thêm sản phẩm
            </Link>
          )}
        </div>
      </div>

      {/* Bộ lọc danh mục dạng chip */}
      <div className="d-flex flex-wrap align-items-center gap-2 mb-4">
        {allCategories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`btn btn-sm rounded-pill ${
              selectedCategory === cat ? 'btn-primary' : 'btn-outline-secondary'
            }`}
            onClick={() => handleCategoryChange(cat)}
          >
            {cat}
          </button>
        ))}
        {hasActiveFilter && (
          <button
            type="button"
            className="btn btn-link btn-sm text-decoration-none text-danger ms-auto"
            onClick={handleResetFilters}
          >
            ✕ Xóa bộ lọc
          </button>
        )}
      </div>

      {loading ? (
        <div className="text-center py-5 text-secondary">
          <div className="spinner-border text-primary mb-3" role="status" />
          <p className="mb-0">Đang tải danh sách sản phẩm...</p>
        </div>
      ) : filteredAndSorted.length === 0 ? (
        <div className="card bg-body-tertiary border-secondary-subtle text-center py-5">
          <div className="card-body">
            <h5 className="mb-2">Không tìm thấy sản phẩm phù hợp</h5>
            <p className="text-secondary small mb-3">
              Hãy thử nới lỏng khoảng giá, đổi thương hiệu hoặc xóa từ khóa tìm kiếm.
            </p>
            <button
              type="button"
              className="btn btn-outline-primary btn-sm"
              onClick={handleResetFilters}
            >
              Xem tất cả sản phẩm
            </button>
          </div>
        </div>
      ) : (
        <>
          {viewMode === 'grid' ? (
            <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-4">
              {paginatedProducts.map((product) => (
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
          ) : (
            <div className="d-flex flex-column gap-3">
              {paginatedProducts.map((p) => {
                const fav = isFavorite(p.id);
                const cmp = isCompared(p.id);
                return (
                  <div
                    key={p.id}
                    className="card bg-body-tertiary border-secondary-subtle overflow-hidden product-card"
                    onClick={() => navigate(`/itemDetail?id=${p.id}`)}
                  >
                    <div className="row g-0 align-items-center">
                      <div className="col-sm-4 col-md-3">
                        <div className="ratio ratio-4x3 bg-body-secondary">
                          <img
                            src={formatImageSrc(p.image) || defaultImg}
                            alt={p.name}
                            className="w-100 h-100 object-fit-cover"
                            loading="lazy"
                          />
                        </div>
                      </div>
                      <div className="col-sm-8 col-md-9">
                        <div className="card-body">
                          <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                            <span className="badge text-bg-secondary">{p.category}</span>
                            {p.brand && <span className="text-secondary small">{p.brand}</span>}
                            {p.sponsored && <span className="badge text-bg-warning">Đối tác</span>}
                            <span className="text-warning small fw-semibold ms-auto">
                              ★ {p.avgRating > 0 ? p.avgRating.toFixed(1) : 'Mới'} ({p.reviewCount}) • 👁 {p.views}
                            </span>
                          </div>
                          <h5 className="fw-bold mb-1">{p.name}</h5>
                          <div className="fw-bold text-primary mb-2">{formatPrice(p.price)}</div>
                          <p className="text-secondary small mb-3 text-clamp-2">
                            {p.description || 'Chưa có mô tả cho sản phẩm này.'}
                          </p>
                          <div className="d-flex flex-wrap gap-2">
                            <span className="btn btn-primary btn-sm">Xem chi tiết →</span>
                            <button
                              type="button"
                              className={`btn btn-sm ${fav ? 'btn-danger' : 'btn-outline-danger'}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleFavorite(p.id);
                              }}
                            >
                              {fav ? '♥ Đã lưu' : '♡ Lưu'}
                            </button>
                            <button
                              type="button"
                              className={`btn btn-sm ${cmp ? 'btn-secondary' : 'btn-outline-secondary'}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleCompare(p.id);
                              }}
                            >
                              {cmp ? '✓ Đang so sánh' : '⚖ So sánh'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {totalPages > 1 && (
            <nav aria-label="Phân trang sản phẩm" className="mt-4">
              <ul className="pagination justify-content-center mb-0">
                <li className={`page-item ${safePage === 1 ? 'disabled' : ''}`}>
                  <button
                    className="page-link"
                    onClick={() => handlePageChange(safePage - 1)}
                    disabled={safePage === 1}
                  >
                    Trước
                  </button>
                </li>

                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
                  <li key={page} className={`page-item ${page === safePage ? 'active' : ''}`}>
                    <button className="page-link" onClick={() => handlePageChange(page)}>
                      {page}
                    </button>
                  </li>
                ))}

                <li className={`page-item ${safePage === totalPages ? 'disabled' : ''}`}>
                  <button
                    className="page-link"
                    onClick={() => handlePageChange(safePage + 1)}
                    disabled={safePage === totalPages}
                  >
                    Sau
                  </button>
                </li>
              </ul>
            </nav>
          )}
        </>
      )}
    </div>
  );
}

import { Link, useSearchParams } from 'react-router-dom';
import { useContext, useEffect, useMemo, useState } from 'react';
import { callGraphQL } from '../api';
import Item from '../components/item';
import { AppContext } from '../context/AppContext';
import { PRODUCT_CATEGORIES, canManageProducts } from '../utils/roles';

const ITEMS_PER_PAGE = 8;

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState(() => searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(
    () => searchParams.get('category') || 'Tất cả'
  );
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AppContext);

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
        setProducts(data.products || []);
      } catch (err) {
        alert(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const syncParams = (nextQ, nextCategory) => {
    const params = {};
    if (nextQ.trim()) params.q = nextQ;
    if (nextCategory && nextCategory !== 'Tất cả') params.category = nextCategory;
    setSearchParams(params, { replace: true });
  };

  const filteredAndSorted = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    let list = [...products];

    if (selectedCategory !== 'Tất cả') {
      list = list.filter((p) => (p.category || 'Khác') === selectedCategory);
    }

    if (keyword) {
      list = list.filter(
        (p) =>
          (p.name || '').toLowerCase().includes(keyword) ||
          (p.description || '').toLowerCase().includes(keyword) ||
          (p.brand || '').toLowerCase().includes(keyword) ||
          (p.category || '').toLowerCase().includes(keyword)
      );
    }

    if (sortBy === 'newest') {
      list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    } else if (sortBy === 'views') {
      list.sort((a, b) => (b.views || 0) - (a.views || 0));
    } else if (sortBy === 'rating') {
      list.sort((a, b) => (b.avgRating || 0) - (a.avgRating || 0));
    } else if (sortBy === 'price-asc') {
      list.sort((a, b) => (a.price || 0) - (b.price || 0));
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => (b.price || 0) - (a.price || 0));
    } else if (sortBy === 'name-asc') {
      list.sort((a, b) => (a.name || '').localeCompare(b.name || '', 'vi'));
    }
    return list;
  }, [products, search, selectedCategory, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedProducts = filteredAndSorted.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handleSearchChange = (value) => {
    setSearch(value);
    setCurrentPage(1);
    syncParams(value, selectedCategory);
  };

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    setCurrentPage(1);
    syncParams(search, cat);
  };

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
            style={{ minWidth: 230 }}
            placeholder="Tìm tên, thương hiệu, mô tả..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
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
          {canManageProducts(user) && (
            <Link to="/admin" className="btn btn-primary btn-sm text-nowrap">
              + Thêm sản phẩm
            </Link>
          )}
        </div>
      </div>

      {/* Bộ lọc danh mục dạng chip */}
      <div className="d-flex flex-wrap gap-2 mb-4">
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
              Hãy thử chọn danh mục khác hoặc xóa từ khóa tìm kiếm.
            </p>
            <button
              type="button"
              className="btn btn-outline-primary btn-sm"
              onClick={() => {
                setSearch('');
                setSelectedCategory('Tất cả');
                setSearchParams({}, { replace: true });
              }}
            >
              Xem tất cả sản phẩm
            </button>
          </div>
        </div>
      ) : (
        <>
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

import { Link, useSearchParams } from 'react-router-dom';
import { useContext, useEffect, useMemo, useState } from 'react';
import { callGraphQL } from '../api';
import Item from '../components/item';
import { AppContext } from '../context/AppContext';
import { canManageProducts } from '../utils/roles';

const ITEMS_PER_PAGE = 8;

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState(() => searchParams.get('q') || '');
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

  const filteredAndSorted = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    const list = keyword
      ? products.filter(
          (p) =>
            (p.name || '').toLowerCase().includes(keyword) ||
            (p.description || '').toLowerCase().includes(keyword)
        )
      : [...products];

    if (sortBy === 'newest') {
      list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    } else if (sortBy === 'oldest') {
      list.sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
    } else if (sortBy === 'name-asc') {
      list.sort((a, b) => (a.name || '').localeCompare(b.name || '', 'vi'));
    } else if (sortBy === 'name-desc') {
      list.sort((a, b) => (b.name || '').localeCompare(a.name || '', 'vi'));
    }
    return list;
  }, [products, search, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedProducts = filteredAndSorted.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handleSearchChange = (value) => {
    setSearch(value);
    setCurrentPage(1);
    if (value.trim()) {
      setSearchParams({ q: value }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div className="d-flex align-items-center gap-2">
          <h2 className="h3 fw-bold mb-0">Danh mục sản phẩm</h2>
          <span className="badge rounded-pill text-bg-secondary">{filteredAndSorted.length}</span>
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2">
          <input
            type="search"
            className="form-control form-control-sm"
            style={{ minWidth: 230 }}
            placeholder="Tìm tên hoặc mô tả sản phẩm..."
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
            <option value="oldest">Cũ nhất</option>
            <option value="name-asc">Tên A → Z</option>
            <option value="name-desc">Tên Z → A</option>
          </select>
          {canManageProducts(user) && (
            <Link to="/admin" className="btn btn-primary btn-sm text-nowrap">
              + Thêm sản phẩm
            </Link>
          )}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5 text-secondary">
          <div className="spinner-border text-primary mb-3" role="status" />
          <p className="mb-0">Đang tải danh sách sản phẩm...</p>
        </div>
      ) : filteredAndSorted.length === 0 ? (
        <div className="card bg-body-tertiary border-secondary-subtle text-center py-5">
          <div className="card-body">
            <h5 className="mb-2">
              {search.trim() ? 'Không tìm thấy sản phẩm phù hợp' : 'Hiện chưa có sản phẩm nào'}
            </h5>
            <p className="text-secondary small mb-0">
              {search.trim()
                ? 'Hãy thử tìm kiếm bằng từ khóa khác.'
                : 'Thông tin sản phẩm sẽ hiển thị tại đây sau khi được cập nhật.'}
            </p>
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

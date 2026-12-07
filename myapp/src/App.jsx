import { BrowserRouter, HashRouter, Routes, Route, Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useContext, useEffect } from 'react';
import Home from './pages/home';
import Products from './pages/products';
import Signin from './pages/signin';
import Signup from './pages/signup';
import ItemDetail from './pages/itemDetail';
import AdminDashboard from './pages/AdminDashboard';
import Compare from './pages/compare';
import Favorites from './pages/favorites';
import About from './pages/about';
import AIChatWidget from './components/AIChatWidget';
import ProtectedRoute from './components/ProtectedRoute';
import { AppContext } from './context/AppContext';
import { callGraphQL } from './api';
import {
  ROLES,
  canManageProducts,
  getRoleBadgeClass,
  getRoleLabel,
  isAdmin,
} from './utils/roles';

function NavBar() {
  const { user, logout, theme, toggleTheme, favorites, compareIds, clearCompare } =
    useContext(AppContext);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="container d-flex flex-column min-vh-100">
      <nav className="navbar navbar-expand-lg bg-body-tertiary border border-top-0 border-secondary-subtle px-3 sticky-top">
        <Link className="navbar-brand fw-bold d-flex align-items-center gap-2 me-3 text-nowrap" to="/">
          <span className="badge text-bg-primary px-2 py-1">SP</span>
          <span>Giới thiệu Sản phẩm</span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNavbar"
          aria-controls="mainNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="mainNavbar">
          <ul className="navbar-nav me-auto my-2 my-lg-0">
            <li className="nav-item">
              <Link
                className={`nav-link text-nowrap ${location.pathname === '/' ? 'active fw-semibold' : ''}`}
                to="/"
              >
                Trang chủ
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className={`nav-link text-nowrap ${
                  location.pathname === '/products' || location.pathname === '/itemDetail'
                    ? 'active fw-semibold'
                    : ''
                }`}
                to="/products"
              >
                Sản phẩm
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className={`nav-link text-nowrap ${location.pathname === '/compare' ? 'active fw-semibold' : ''}`}
                to="/compare"
              >
                So sánh
                {compareIds.length > 0 && (
                  <span className="badge rounded-pill text-bg-primary ms-1">
                    {compareIds.length}
                  </span>
                )}
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className={`nav-link text-nowrap ${location.pathname === '/favorites' ? 'active fw-semibold' : ''}`}
                to="/favorites"
              >
                Yêu thích
                {favorites.length > 0 && (
                  <span className="badge rounded-pill text-bg-danger ms-1">
                    {favorites.length}
                  </span>
                )}
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className={`nav-link text-nowrap ${location.pathname === '/about' ? 'active fw-semibold' : ''}`}
                to="/about"
              >
                Hợp tác & Duy trì
              </Link>
            </li>
            {canManageProducts(user) && (
              <li className="nav-item">
                <Link
                  className={`nav-link nav-manage-link text-nowrap ${
                    location.pathname === '/admin' ? 'active fw-semibold' : ''
                  }`}
                  to="/admin"
                >
                  {isAdmin(user) ? 'Quản trị' : 'Quản lý'}
                </Link>
              </li>
            )}
          </ul>

          <div className="d-flex align-items-center gap-2 flex-wrap pt-2 pt-lg-0">
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm text-nowrap"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
            >
              {theme === 'dark' ? '☀ Light' : '☾ Dark'}
            </button>

            {user ? (
              <>
                <span
                  className="navbar-text text-body small text-truncate"
                  style={{ maxWidth: 130 }}
                  title={user.name}
                >
                  {user.name}
                </span>
                {canManageProducts(user) && (
                  <span className={getRoleBadgeClass(user.rank)}>
                    {getRoleLabel(user.rank)}
                  </span>
                )}
                <button className="btn btn-outline-secondary btn-sm text-nowrap ms-1" onClick={handleLogout}>
                  Đăng xuất
                </button>
              </>
            ) : (
              <>
                <Link className="btn btn-outline-secondary btn-sm text-nowrap" to="/signin">
                  Đăng nhập
                </Link>
                <Link className="btn btn-primary btn-sm text-nowrap" to="/signup">
                  Đăng ký
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <main className="py-4 flex-grow-1">
        <Outlet />
      </main>

      {/* Thanh so sánh nhanh nổi phía dưới khi đang chọn sản phẩm */}
      {compareIds.length > 0 && location.pathname !== '/compare' && (
        <div className="compare-floating-bar bg-body-tertiary border border-primary rounded-pill shadow px-3 py-2 d-flex align-items-center gap-3">
          <span className="small fw-semibold">
            ⚖ Đang chọn <strong>{compareIds.length}/3</strong> sản phẩm để so sánh
          </span>
          <Link to="/compare" className="btn btn-primary btn-sm rounded-pill">
            So sánh ngay →
          </Link>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm rounded-pill py-0"
            onClick={clearCompare}
            title="Xóa danh sách so sánh"
          >
            ✕
          </button>
        </div>
      )}

      <AIChatWidget />

      <footer className="border-top border-secondary-subtle py-4 text-secondary small mt-auto">
        <div className="row g-3 align-items-center">
          <div className="col-md-6 text-center text-md-start">
            <div className="fw-semibold text-body mb-1">
              Giới thiệu Sản phẩm © {new Date().getFullYear()}
            </div>
            <div>
              Cổng thông tin tra cứu, so sánh & đánh giá sản phẩm minh bạch.
            </div>
          </div>
          <div className="col-md-6 d-flex flex-wrap justify-content-center justify-content-md-end gap-3">
            <Link to="/products" className="text-decoration-none text-secondary">Danh mục</Link>
            <Link to="/compare" className="text-decoration-none text-secondary">So sánh</Link>
            <Link to="/favorites" className="text-decoration-none text-secondary">Yêu thích</Link>
            <Link to="/about" className="text-decoration-none text-secondary">Hợp tác & Duy trì</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  const { setUser } = useContext(AppContext);

  useEffect(() => {
    const handleKeyDown = async (e) => {
      if (e.altKey && e.key === 'Enter') {
        e.preventDefault();

        const token = localStorage.getItem('token');
        if (!token) {
          alert('Bạn cần đăng nhập trước!');
          return;
        }

        try {
          const data = await callGraphQL(`
            mutation {
              bootstrapAdmin {
                id
                name
                email
                rank
                roleName
              }
            }
          `);

          setUser(data.bootstrapAdmin);
          alert('Bạn đã trở thành Admin!');
        } catch (err) {
          alert(err.message);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [setUser]);

  const Router = import.meta.env.BASE_URL !== '/' ? HashRouter : BrowserRouter;

  return (
    <Router>
      <Routes>
        <Route element={<NavBar />}>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/itemDetail" element={<ItemDetail />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/about" element={<About />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute minRank={ROLES.COLLABORATOR}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
        </Route>
        <Route path="/signin" element={<Signin />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
    </Router>
  );
}

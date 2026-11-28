import { BrowserRouter, Routes, Route, Link, Outlet, useLocation } from 'react-router-dom';
import Home from './pages/home';
import Products from './pages/products';
import Signin from './pages/signin';
import Signup from './pages/signup';
import { useContext } from 'react';
import { AppContext } from './context/AppContext';

function NavBar() {
  const { user, setUser } = useContext(AppContext)
  const location = useLocation();
  return (
    <>
      <nav className="navbar navbar-expand sticky-top text-bg-dark">
        <div className="container-fluid">
          <Link className="navbar-brand" to="/">
            WebSiteName
          </Link>
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <Link
                className={`nav-link ${location.pathname === '/' ? 'active fw-bold' : ''}`}
                to="/"
              >
                Trang chủ
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className={`nav-link ${location.pathname === '/products' ? 'active fw-bold' : ''}`}
                to="/products"
              >
                Sản phẩm
              </Link>
            </li>
          </ul>
          <ul className="navbar-nav ms-auto gap-3 me-2">
            {user ?
              (
                <>
                  <li className="nav-item">
                    {user?.name}
                  </li>
                  <li className="nav-item">
                    <button onClick={() => setUser(null)}>
                      Logout
                    </button>
                  </li>
                </>
              ) :
              (
                <>
                  <li className="nav-item">
                    <Link
                      className={`nav-link ${location.pathname === '/signin' ? 'active fw-bold' : ''}`}
                      to="/signin"
                    >
                      Đăng nhập
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link
                      className={`nav-link ${location.pathname === '/signup' ? 'active fw-bold' : ''}`}
                      to="/signup"
                    >
                      Đăng ký
                    </Link>
                  </li>
                </>
              )
            }
          </ul>
        </div>
      </nav>
      <div style={{ padding: '20px' }}>
        <Outlet />
      </div>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<NavBar />} >
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
        </Route>
      </Routes>
      {/* Khu vực hiển thị nội dung từng trang */}
      <Routes>
        <Route path='/signin' element={<Signin />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
    </BrowserRouter>
  );
}

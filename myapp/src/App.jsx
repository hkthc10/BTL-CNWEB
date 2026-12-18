import { HashRouter, Routes, Route, Link, Outlet, useLocation } from 'react-router-dom';
import Home from './pages/home';
import Products from './pages/products';
import Signin from './pages/signin';
import Signup from './pages/signup';
import { useContext, useEffect, useRef } from 'react';
import { AppContext } from './context/AppContext';
import ItemDetail from './pages/itemDetail';
import AddProduct from './pages/addProduct';
import ApproveProducts from './pages/approveProducts';
import ManageRoles from './pages/manageRoles';
import About from './pages/about';
import { callGraphQL } from './api';

function NavBar() {
  const { user, setUser, searchQuery, setSearchQuery } = useContext(AppContext);
  const location = useLocation();
  const searchRef = useRef(null);

  useEffect(() => {
    if (location.pathname === '/products') {
      searchRef.current?.focus();
    }
  }, [location.pathname]);

  useEffect(() => {
    if (!user?.email && !user?.name) return;

    let cancelled = false;
    const syncUser = async () => {
      try {
        const data = await callGraphQL(
          `query($name: String, $email: String) {
            user(name: $name, email: $email) {
              name
              email
              rank
            }
          }`,
          {
            name: user.name,
            email: user.email,
          }
        );

        if (cancelled || !data?.user) return;

        const latestUser = {
          name: data.user.name,
          email: data.user.email,
          rank: data.user.rank ?? 0,
        };

        if (
          latestUser.rank !== user.rank ||
          latestUser.name !== user.name ||
          latestUser.email !== user.email
        ) {
          sessionStorage.setItem("User", JSON.stringify(latestUser));
          setUser(latestUser);
        }
      } catch {
        // Giữ nguyên state hiện tại nếu server chưa chạy hoặc lỗi mạng
      }
    };

    syncUser();
    window.addEventListener("focus", syncUser);
    return () => {
      cancelled = true;
      window.removeEventListener("focus", syncUser);
    };
  }, [user?.name, user?.email, user?.rank, location.pathname, setUser]);

  const role = (user?.rank ?? 0) === 0 ? 'User' : user?.rank === 1 ? 'Staff/Mod' : user?.rank === 2 ? 'Admin' : '';

  return (
    <>
      <nav className="navbar navbar-expand sticky-top text-bg-dark">
        <div className="container-fluid px-2">
          <div className="d-flex align-items-center">
            <Link className="navbar-brand me-2 py-0" to="/" style={{ fontSize: '16px' }}>
              Web
            </Link>
            <ul className="navbar-nav" style={{ fontSize: '14px' }}>
              <li className="nav-item">
                <Link
                  className={`nav-link px-2 ${location.pathname === '/' ? 'active fw-bold' : ''}`}
                  to="/"
                >
                  Trang chủ
                </Link>
              </li>
              <li className="nav-item">
                <Link
                  className={`nav-link px-2 ${location.pathname === '/products' ? 'active fw-bold' : ''}`}
                  to="/products"
                >
                  Sản phẩm
                </Link>
              </li>
              <li className="nav-item">
                <Link
                  className={`nav-link px-2 ${location.pathname === '/addProduct' ? 'active fw-bold' : ''}`}
                  to="/addProduct"
                >
                  Thêm sản phẩm
                </Link>
              </li>
              <li className="nav-item">
                <Link
                  className={`nav-link px-2 ${location.pathname === '/about' ? 'active fw-bold' : ''}`}
                  to="/about"
                >
                  Giới thiệu
                </Link>
              </li>
              {(user?.rank ?? 0) >= 1 && (
                <li className="nav-item">
                  <Link
                    className={`nav-link px-2 ${location.pathname === '/approveProducts' ? 'active fw-bold' : ''}`}
                    to="/approveProducts"
                  >
                    Duyệt sản phẩm
                  </Link>
                </li>
              )}
              {(user?.rank ?? 0) === 2 && (
                <li className="nav-item">
                  <Link
                    className={`nav-link px-2 ${location.pathname === '/manageRoles' ? 'active fw-bold' : ''}`}
                    to="/manageRoles"
                  >
                    Quản lý Role
                  </Link>
                </li>
              )}
            </ul>
          </div>
          <ul className="navbar-nav ms-auto align-items-center gap-2">
            {location.pathname === '/products' && (
              <li className="nav-item" style={{ width: '170px' }}>
                <input
                  ref={searchRef}
                  className="form-control form-control-sm"
                  type="search"
                  placeholder="Tìm kiếm sản phẩm..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </li>
            )}
            {user ?
              (
                <>
                  <li className="nav-item d-flex align-items-center gap-2">
                    <span className="badge bg-secondary">
                      {role}
                    </span>
                    <span className="navbar-text text-white fw-semibold">
                      Xin chào, {user.name}
                    </span>
                  </li>
                  <li className="nav-item">
                    <button onClick={() => { sessionStorage.removeItem("User"); setUser(null) }}>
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
  const { user, setUser } = useContext(AppContext);

  useEffect(() => {
    const handleKeyDown = async (e) => {
      if (e.altKey && (e.key === "Enter" || e.code === "Enter" || e.code === "NumpadEnter")) {
        e.preventDefault();

        // 1. Lấy dữ liệu user từ AppContext (hoặc sessionStorage)
        const savedUser = sessionStorage.getItem("User");
        const currentUser = user || (savedUser ? JSON.parse(savedUser) : null);
        if (!currentUser) {
          alert("Bạn cần đăng nhập trước!");
          return;
        }

        try {
          // 2. Gọi trực tiếp callGraphQL bằng mutation setUserRank có sẵn
          const identify = currentUser.email
            ? { email: currentUser.email }
            : { name: currentUser.name };

          const nextRank = (currentUser.rank ?? 0) === 2 ? 0 : 2;
          const res = await callGraphQL(
            `mutation SetUserRank($rank: Int!, $identify: Identify!) {
              setUserRank(rank: $rank, identify: $identify)
            }`,
            {
              // Nếu Identify là @oneOf thì chỉ truyền 1 trường (email hoặc name)
              identify,
              rank: nextRank,
            }
          );

          if (!res?.setUserRank) {
            alert("Không tìm thấy tài khoản trên server!");
            return;
          }

          // 3. Cập nhật lại rank trong sessionStorage và AppContext để Navbar cập nhật ngay
          const updatedUser = { ...currentUser, rank: nextRank };
          sessionStorage.setItem("User", JSON.stringify(updatedUser));
          setUser(updatedUser);

          const msg = nextRank === 2 ? "Bạn đã trở thành Admin!" : "Bạn đã chuyển lại thành User!";
          alert(msg);
          console.log(msg);
        } catch (err) {
          if (err.message === 'Failed to fetch') {
            console.log(err);
          } else {
            alert(err.message);
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown, true);
    return () => {
      window.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [user, setUser]);
  return (
    <HashRouter>
      <Routes>
        <Route element={<NavBar />} >
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/addProduct" element={<AddProduct />} />
          <Route path="/about" element={<About />} />
          <Route path="/approveProducts" element={<ApproveProducts />} />
          <Route path="/manageRoles" element={<ManageRoles />} />
          <Route path="/itemDetail" element={<ItemDetail />} />
        </Route>
        <Route path='/signin' element={<Signin />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
    </HashRouter>
  );
}

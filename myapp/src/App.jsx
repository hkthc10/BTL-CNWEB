import { BrowserRouter, Routes, Route, Link, Outlet, useLocation } from 'react-router-dom';
import Home from './pages/home';
import Products from './pages/products';
import Signin from './pages/signin';
import Signup from './pages/signup';
import { useContext, useEffect } from 'react';
import { AppContext } from './context/AppContext';
import ItemDetail from './pages/itemDetail';
import AddProduct from './pages/addProduct';
import ApproveProducts from './pages/approveProducts';
import { callGraphQL } from './api';

function NavBar() {
  const { user, setUser, searchQuery, setSearchQuery } = useContext(AppContext);
  const location = useLocation();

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
          localStorage.setItem("User", JSON.stringify(latestUser));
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
              WebSiteName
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
            </ul>
          </div>
          <ul className="navbar-nav ms-auto align-items-center gap-2">
            {location.pathname === '/products' && (
              <li className="nav-item" style={{ width: '170px' }}>
                <input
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
                    <button onClick={() => { localStorage.removeItem("User"); setUser(null) }}>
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
  const { setUser } = useContext(AppContext);

  useEffect(() => {
    const handleKeyDown = async (e) => {
      if (e.altKey && e.key === "Enter") {
        e.preventDefault();

        // 1. Lấy và parse dữ liệu user an toàn (đúng key "User")
        const savedUser = localStorage.getItem("User");
        if (!savedUser) {
          alert("Bạn cần đăng nhập trước!");
          return;
        }

        const parsedUser = JSON.parse(savedUser);

        try {
          // 2. Gọi trực tiếp callGraphQL bằng mutation setUserRank có sẵn
          const res = await callGraphQL(
            `mutation SetUserRank($rank: Int!, $identify: Identify!) {
              setUserRank(rank: $rank, identify: $identify)
            }`,
            {
              // Nếu Identify là @oneOf thì chỉ truyền 1 trường (email hoặc name)
              identify: {
                email: parsedUser.email,
              },
              rank: 2,
            }
          );

          if (!res?.setUserRank) {
            alert("Không tìm thấy tài khoản trên server!");
            return;
          }

          // 3. Cập nhật lại rank trong localStorage và AppContext để Navbar cập nhật ngay
          const updatedUser = { ...parsedUser, rank: 2 };
          localStorage.setItem("User", JSON.stringify(updatedUser));
          setUser(updatedUser);

          alert("Bạn đã trở thành Admin!");
          console.log("Bạn đã trở thành Admin");
        } catch (err) {
          if (err.message === 'Failed to fetch') {
            console.log(err);
          } else {
            alert(err.message);
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [setUser]);
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<NavBar />} >
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/addProduct" element={<AddProduct />} />
          <Route path="/approveProducts" element={<ApproveProducts />} />
          <Route path="/itemDetail" element={<ItemDetail />} />
        </Route>
        <Route path='/signin' element={<Signin />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
    </BrowserRouter>
  );
}

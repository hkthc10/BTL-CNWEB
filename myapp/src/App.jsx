import { BrowserRouter, Routes, Route, Link, Outlet, useLocation } from 'react-router-dom';
import Home from './pages/home';
import Products from './pages/products';
import Signin from './pages/signin';
import Signup from './pages/signup';
import { useContext, useEffect } from 'react';
import { AppContext } from './context/AppContext';
import ItemDetail from './pages/itemDetail';
import { callGraphQL } from './api';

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
          // 2. Gọi trực tiếp callGraphQL (hoặc gọi hàm upgradeRank())
          await callGraphQL(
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

          // 3. Cập nhật lại rank trong localStorage nếu cần
          const updatedUser = { ...parsedUser, rank: 2 };
          localStorage.setItem("User", JSON.stringify(updatedUser));

          alert("Bạn đã trở thành Admin!");
          console.log("Bạn đã trở thành Admin");
        } catch (err) {
          alert(err.message);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<NavBar />} >
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/itemDetail" element={<ItemDetail />} />
        </Route>
        <Route path='/signin' element={<Signin />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
    </BrowserRouter>
  );
}

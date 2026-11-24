import { BrowserRouter, Routes, Route, Link, Outlet } from 'react-router-dom';
import Home from './pages/home';
import Products from './pages/products';
import ProductDetail from './pages/productDetail';
import Login from './pages/signin';
import Signup from './pages/signup';
import Logout from './pages/logout';

function NavBar() {
  return (
    <>
      <nav style={{ padding: '10px', background: '#eee', display: 'flex', gap: '20px' }}>
        <Link to="/">Trang chủ</Link>
        <Link to="/products">Sản phẩm</Link>
        <Link to="/signin">Đăng nhập</Link>
        <Link to="/signup">Đăng ký</Link>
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
        <Route element={<NavBar />}>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          {/* Dấu hai chấm (:id) báo hiệu đây là tham số động */}
          <Route path="/products/:id" element={<ProductDetail />} />
        </Route>
      </Routes>
      {/* Khu vực hiển thị nội dung từng trang */}
      <Routes>
        <Route path='/signin' element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
    </BrowserRouter>
  );
}

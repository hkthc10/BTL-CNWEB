import { Link, useNavigate } from 'react-router-dom';
import { useContext, useState } from 'react';
import { callGraphQL, IS_DEMO_MODE } from '../api';
import { AppContext } from '../context/AppContext';

export default function Signin() {
  const [tt, setTT] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { setUser, theme, toggleTheme } = useContext(AppContext);
  const navigate = useNavigate();

  const handleSignin = async (e) => {
    e.preventDefault();
    if (!tt.trim() || !password) {
      alert('Vui lòng nhập đầy đủ thông tin đăng nhập');
      return;
    }

    setSubmitting(true);
    try {
      const sign = await callGraphQL(
        `
          mutation($tt: String!, $password: String!) {
            signin(tt: $tt, password: $password)
          }
        `,
        { tt: tt.trim(), password }
      );

      localStorage.setItem('token', sign.signin);

      const data = await callGraphQL(`
        query {
          me {
            id
            name
            email
            rank
            roleName
          }
        }
      `);

      if (!data.me) {
        throw new Error('Không thể tải thông tin tài khoản');
      }

      setUser(data.me);
      alert('Đăng nhập thành công!');
      navigate('/');
    } catch (error) {
      localStorage.removeItem('token');
      alert(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container min-vh-100 d-flex flex-column justify-content-center align-items-center py-4">
      <div className="w-100" style={{ maxWidth: 420 }}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={() => navigate('/')}
          >
            ← Trang chủ
          </button>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={toggleTheme}
          >
            {theme === 'dark' ? '☀ Light' : '☾ Dark'}
          </button>
        </div>

        <div className="card bg-body-tertiary border-secondary-subtle shadow">
          <div className="card-body p-4">
            <div className="text-center mb-4">
              <span className="badge text-bg-primary fs-6 px-3 py-2 mb-2">SP</span>
              <h3 className="fw-bold mb-1">Đăng nhập</h3>
              <p className="text-secondary small mb-0">Đăng nhập vào hệ thống giới thiệu sản phẩm</p>
            </div>

            <form onSubmit={handleSignin}>
              <div className="mb-3">
                <label htmlFor="signin-tt" className="form-label">
                  Tên hoặc Email
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="signin-tt"
                  placeholder="Nhập tên hoặc email..."
                  value={tt}
                  onChange={(e) => setTT(e.target.value)}
                  autoComplete="username"
                />
              </div>

              <div className="mb-4">
                <label htmlFor="signin-password" className="form-label">
                  Mật khẩu
                </label>
                <input
                  type="password"
                  className="form-control"
                  id="signin-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </div>

              <button type="submit" className="btn btn-primary w-100" disabled={submitting}>
                {submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
              </button>
            </form>

            <hr className="my-4" />
            <p className="text-center text-secondary small mb-0">
              Chưa có tài khoản?{' '}
              <Link to="/signup" className="text-decoration-none fw-semibold">
                Đăng ký ngay
              </Link>
            </p>

            {IS_DEMO_MODE && (
              <div className="alert alert-secondary small mt-3 mb-0 py-2">
                <div className="fw-semibold mb-1">Tài khoản trải nghiệm (GitHub Pages):</div>
                <div>• Admin: <code>admin@demo.vn</code> / <code>123456</code></div>
                <div>• CTV: <code>ctv@demo.vn</code> / <code>123456</code></div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

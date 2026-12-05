import { Link, useNavigate } from 'react-router-dom';
import { useContext, useState } from 'react';
import { callGraphQL } from '../api';
import { AppContext } from '../context/AppContext';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { setUser, theme, toggleTheme } = useContext(AppContext);
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password) {
      alert('Vui lòng điền đầy đủ thông tin đăng ký');
      return;
    }

    setSubmitting(true);
    try {
      await callGraphQL(
        `mutation($name: String!, $email: String!, $password: String!) {
          signup(name: $name, email: $email, password: $password)
        }`,
        { name: name.trim(), email: email.trim(), password }
      );

      const sign = await callGraphQL(
        `mutation($tt: String!, $password: String!) {
          signin(tt: $tt, password: $password)
        }`,
        { tt: email.trim(), password }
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

      setUser(data.me);
      alert('Đăng ký thành công!');
      navigate('/');
    } catch (error) {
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
              <h3 className="fw-bold mb-1">Đăng ký</h3>
              <p className="text-secondary small mb-0">Tạo tài khoản mới</p>
            </div>

            <form onSubmit={handleSignup}>
              <div className="mb-3">
                <label htmlFor="signup-name" className="form-label">
                  Họ và tên
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="signup-name"
                  placeholder="Nguyễn Văn A"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                />
              </div>

              <div className="mb-3">
                <label htmlFor="signup-email" className="form-label">
                  Email
                </label>
                <input
                  type="email"
                  className="form-control"
                  id="signup-email"
                  placeholder="ban@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>

              <div className="mb-4">
                <label htmlFor="signup-password" className="form-label">
                  Mật khẩu
                </label>
                <input
                  type="password"
                  className="form-control"
                  id="signup-password"
                  placeholder="Tạo mật khẩu..."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                />
              </div>

              <button type="submit" className="btn btn-primary w-100" disabled={submitting}>
                {submitting ? 'Đang tạo tài khoản...' : 'Đăng ký'}
              </button>
            </form>

            <hr className="my-4" />
            <p className="text-center text-secondary small mb-0">
              Đã có tài khoản?{' '}
              <Link to="/signin" className="text-decoration-none fw-semibold">
                Đăng nhập
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

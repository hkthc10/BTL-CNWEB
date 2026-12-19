import { Link, useNavigate } from 'react-router-dom';
import './signin&signup.css';
import { useContext, useEffect, useRef, useState } from 'react';
import { callGraphQL } from '../api';
import { AppContext } from '../context/AppContext';

export default function Signin() {
  const [tt, setTT] = useState('');
  const [password, setPassword] = useState('');
  const ttRef = useRef(null);
  const passwordRef = useRef(null);
  const { setUser } = useContext(AppContext)
  const navigate = useNavigate();

  useEffect(() => {
    ttRef.current?.focus();
  }, []);
  const handleSignin = async () => {
    if (tt.length < 5) {
      alert("Tên phải có ít nhất 5 ký tự");
      ttRef.current?.focus();
      return;
    }
    if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
      alert("Mật khẩu phải có cả chữ và số");
      passwordRef.current?.focus();
      return;
    }
    try {
      await callGraphQL(
        `
                    mutation($tt: String!, $password: String!) 
                    {
                        signin(tt: $tt, password: $password)
                    }
                `,
        { tt, password }
      );
      const data = await callGraphQL(
        `
                query($name: String, $email: String){
                    user(name: $name, email: $email){
                        name
                        email
                        rank
                    }
                }
                `,
        {
          name: tt,
          email: tt
        }
      )
      const userInfo = {
        name: data.user?.name,
        email: data.user?.email,
        rank: data.user?.rank ?? 0
      };
      setUser(userInfo);
      sessionStorage.setItem("User", JSON.stringify(userInfo));
      alert("Đăng nhập thành công");
      navigate('/');
    } catch (error) {
      if (error.message === 'Failed to fetch') {
        console.log(error);
      } else {
        alert(error.message);
      }
    }
  };

  return (
    <div>
      <div className='to-home'>
        <button onClick={() => navigate('/')}>
          ← Trang chủ
        </button>
      </div>
      <div className='container'>
        <Link to={'/signup'} className='change-type'>Chưa có tài khoản? Đăng ký -{">"}</Link>
        <form className='sign-frame' onSubmit={(e) => { e.preventDefault(); handleSignin(); }}>
          <h2 className='title'>Đăng nhập</h2>
          <div className='input-field'>
            <label htmlFor="">Tên hoặc Email</label>
            <input ref={ttRef} type="text" name="" id="" onFocus={(e) => e.target.select()} onClick={(e) => e.target.select()} onChange={(e) => setTT(e.target.value)} />
          </div>

          <div className='input-field'>
            <label htmlFor="">Mật khẩu</label>
            <input ref={passwordRef} type="password" name="" id="" onFocus={(e) => e.target.select()} onClick={(e) => e.target.select()} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button type="submit">Đăng nhập</button>
        </form>
        <Link to={'/signup'} className='forgot-password'>Quên mật khẩu?</Link>
      </div>
    </div>
  );
}
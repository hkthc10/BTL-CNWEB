import { Link } from 'react-router-dom';
import './signin&signup.css';
import { useState } from 'react';

export default function Signin() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    function handelSignin() {
        alert(`${username}, ${password}`);
    }

    return (
        <div>
            <div className='to-home'>
                <button>
                    <Link to={'/'}>{"<"}</Link>
                </button>
            </div>
            <div className='container'>
                <Link to={'/signup'} className='change-type'>Chưa có tài khoản? Đăng ký -{">"}</Link>
                <div className='sign-frame'>
                    <h2 className='title'>Đăng nhập</h2>
                    <div className='input-field'>
                        <label htmlFor="">Tên</label>
                        <input type="text" name="" id="" onChange={(e) => setUsername(e.target.value)} />
                    </div>

                    <div className='input-field'>
                        <label htmlFor="">Mật khẩu</label>
                        <input type="text" name="" id="" onChange={(e) => setPassword(e.target.value)} />
                    </div>
                    <button onClick={handelSignin}>Đăng nhập</button>
                </div>
                <Link to={'/signup'} className='forgot-password'>Quên mật khẩu?</Link>
            </div>
        </div>
    );
}
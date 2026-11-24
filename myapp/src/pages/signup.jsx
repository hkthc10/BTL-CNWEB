import { Link } from 'react-router-dom';
import './signin&signup.css';
import { useState } from 'react';

export default function Signup() {
    const [savePassword, setSavePassword] = useState(false);
    return (
        <div>
            <div className='to-home'>
                <button>
                    <Link to={'/'}>{"<"}</Link>
                </button>
            </div>
            <div className='container'>
                <Link to={'/signin'} className='change-type'>Đã có tài khoản? Đăng nhập -{">"}</Link>
                <div className='sign-frame'>
                    <h2 className='title'>Đăng nhập</h2>
                    <div className='input-field'>
                        <label htmlFor="">Tên</label>
                        <input type="text" name="" id="" />
                    </div>

                    <div className='input-field'>
                        <label htmlFor="">Mật khẩu</label>
                        <input type="text" name="" id="" />
                    </div>
                    
                    <div className='input-checkbox-field'>
                        <input type="checkbox" checked={savePassword} onChange={(e) => setSavePassword(e.target.checked)} name="" id="" />
                        <label htmlFor="" id='save-password'  onClick={(e) => setSavePassword(!savePassword)}>Lưu mật khẩu</label>
                    </div>
                    <button>Đăng nhập</button>
                </div>
            </div>
        </div>
    );
}
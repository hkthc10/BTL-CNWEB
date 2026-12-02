import { Link, Navigate, useNavigate } from 'react-router-dom';
import './signin&signup.css';
import { useContext, useState } from 'react';
import { callGraphQL } from '../api';
import { AppContext } from '../context/AppContext';

export default function Signin() {
    const [tt, setTT] = useState('');
    const [password, setPassword] = useState('');
    const { setUser } = useContext(AppContext)
    const navigate = useNavigate();
    const handleSignin = async () => {
        try {
            const sign = await callGraphQL(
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
                email: data.user?.email
            };
            setUser(userInfo);
            localStorage.setItem("User", JSON.stringify(userInfo));
            alert("Đăng nhập thành công");
            navigate('/');
        } catch (error) {
            alert(error.message);
        }
    };

    return (
        <div>
            <div className='to-home'>
                <button onClick={() => navigate('/')}>
                    {"<"}
                </button>
            </div>
            <div className='container'>
                <Link to={'/signup'} className='change-type'>Chưa có tài khoản? Đăng ký -{">"}</Link>
                <div className='sign-frame'>
                    <h2 className='title'>Đăng nhập</h2>
                    <div className='input-field'>
                        <label htmlFor="">Tên hoặc Email</label>
                        <input type="text" name="" id="" onChange={(e) => setTT(e.target.value)} />
                    </div>

                    <div className='input-field'>
                        <label htmlFor="">Mật khẩu</label>
                        <input type="text" name="" id="" onChange={(e) => setPassword(e.target.value)} />
                    </div>
                    <button onClick={handleSignin}>Đăng nhập</button>
                </div>
                <Link to={'/signup'} className='forgot-password'>Quên mật khẩu?</Link>
            </div>
        </div>
    );
}
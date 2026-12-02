import { Link, useNavigate } from 'react-router-dom';
import './signin&signup.css';
import { useContext, useState } from 'react';
import { callGraphQL } from '../api';
import { AppContext } from '../context/AppContext';

export default function Signup() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [savePassword, setSavePassword] = useState(false);
    const { setUser } = useContext(AppContext)
    const navigate = useNavigate();

    const handleSignup = async () => {
        try {
            const sign = await callGraphQL(
                `mutation($name: String!, $email: String!, $password: String!) {
                signup(name: $name, email: $email, password: $password)
              }`,
                { name, email, password }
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
                { name, email }
            )
            const userInfo = {
                name: data.user?.name,
                email: data.user?.email
            };
            setUser(userInfo);
            localStorage.setItem("User", JSON.stringify(userInfo));
            alert("Đăng ký thành công");
            navigate('/');
        } catch (error) {
            alert(error.message)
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
                <Link to={'/signin'} className='change-type'>Đã có tài khoản? Đăng nhập -{">"}</Link>
                <div className='sign-frame'>
                    <h2 className='title'>Đăng ký</h2>
                    <div className='input-field'>
                        <label htmlFor="">Tên</label>
                        <input type="text" onChange={(e) => setName(e.target.value)} />
                    </div>

                    <div className='input-field'>
                        <label htmlFor="">Email</label>
                        <input type="text" onChange={(e) => setEmail(e.target.value)} />
                    </div>

                    <div className='input-field'>
                        <label htmlFor="">Mật khẩu</label>
                        <input type="text" onChange={(e) => setPassword(e.target.value)} />
                    </div>

                    <div className='input-checkbox-field'>
                        <input type="checkbox" checked={savePassword} onChange={(e) => setSavePassword(e.target.checked)} name="" id="" />
                        <label htmlFor="" id='save-password' onClick={(e) => setSavePassword(!savePassword)}>Lưu mật khẩu</label>
                    </div>
                    <button onClick={handleSignup}>Đăng nhập</button>
                </div>
            </div>
        </div>
    );
}
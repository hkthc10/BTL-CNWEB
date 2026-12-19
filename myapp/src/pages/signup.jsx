import { Link, useNavigate } from 'react-router-dom';
import './signin&signup.css';
import { useContext, useEffect, useRef, useState } from 'react';
import { callGraphQL } from '../api';
import { AppContext } from '../context/AppContext';

export default function Signup() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [savePassword, setSavePassword] = useState(false);
    const nameRef = useRef(null);
    const emailRef = useRef(null);
    const passwordRef = useRef(null);
    const { setUser } = useContext(AppContext)
    const navigate = useNavigate();

    useEffect(() => {
        nameRef.current?.focus();
    }, []);

    const handleSignup = async () => {
        if (name.length < 5) {
            alert("Tên phải có ít nhất 5 ký tự");
            nameRef.current?.focus();
            return;
        }
        if (!email.endsWith('@gmail.com') || email === '@gmail.com') {
            alert("Email phải có @gmail.com");
            emailRef.current?.focus();
            return;
        }
        if (password.length < 6) {
            alert("Mật khẩu phải có ít nhất 6 ký tự");
            passwordRef.current?.focus();
            return;
        }
        if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
            alert("Mật khẩu phải có cả chữ và số");
            passwordRef.current?.focus();
            return;
        }
        try {
            await callGraphQL(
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
                            rank
                        }
                    }
                `,
                { name, email }
            )
            const userInfo = {
                name: data.user?.name,
                email: data.user?.email,
                rank: data.user?.rank ?? 0
            };
            setUser(userInfo);
            sessionStorage.setItem("User", JSON.stringify(userInfo));
            alert("Đăng ký thành công");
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
                <Link to={'/signin'} className='change-type'>Đã có tài khoản? Đăng nhập -{">"}</Link>
                <form className='sign-frame' onSubmit={(e) => { e.preventDefault(); handleSignup(); }}>
                    <h2 className='title'>Đăng ký</h2>
                    <div className='input-field'>
                        <label htmlFor="">Tên</label>
                        <input ref={nameRef} type="text" onFocus={(e) => e.target.select()} onClick={(e) => e.target.select()} onChange={(e) => setName(e.target.value)} />
                    </div>

                    <div className='input-field'>
                        <label htmlFor="">Email</label>
                        <input ref={emailRef} type="text" onFocus={(e) => e.target.select()} onClick={(e) => e.target.select()} onChange={(e) => setEmail(e.target.value)} />
                    </div>

                    <div className='input-field'>
                        <label htmlFor="">Mật khẩu</label>
                        <input ref={passwordRef} type="password" onFocus={(e) => e.target.select()} onClick={(e) => e.target.select()} onChange={(e) => setPassword(e.target.value)} />
                    </div>

                    <div className='input-checkbox-field'>
                        <input type="checkbox" checked={savePassword} onChange={(e) => setSavePassword(e.target.checked)} name="" id="" />
                        <label htmlFor="" id='save-password' onClick={() => setSavePassword(!savePassword)}>Lưu mật khẩu</label>
                    </div>
                    <button type="submit">Đăng ký</button>
                </form>
            </div>
        </div>
    );
}
import { useContext, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './signin&signup.css';
import { callGraphQL } from '../api';
import { AppContext } from '../context/AppContext';

export default function AddProduct() {
  const [name, setName] = useState('');
  const [image, setImage] = useState('');
  const [description, setDescription] = useState('');
  const nameRef = useRef(null);
  const imageRef = useRef(null);
  const descriptionRef = useRef(null);
  const { user } = useContext(AppContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      nameRef.current?.focus();
    }
  }, [user]);

  const isStaffOrAdmin = (user?.rank ?? 0) >= 1;

  const handleAddProduct = async () => {
    if (!user) {
      alert("Bạn cần đăng nhập trước!");
      return;
    }
    if (!name.trim()) {
      alert("Vui lòng nhập tên sản phẩm");
      nameRef.current?.focus();
      return;
    }
    try {
      if (isStaffOrAdmin) {
        await callGraphQL(
          `
            mutation($name: String!, $image: String!, $description: String) {
              addProduct(name: $name, image: $image, description: $description) {
                id
                name
                image
                description
              }
            }
          `,
          { name, image, description }
        );
        alert("Thêm sản phẩm thành công");
        navigate('/products');
      } else {
        await callGraphQL(
          `
            mutation($name: String!, $image: String!, $description: String, $requestedBy: String!) {
              requestAddProduct(name: $name, image: $image, description: $description, requestedBy: $requestedBy) {
                id
                name
              }
            }
          `,
          { name, image, description, requestedBy: user.name }
        );
        alert("Đã gửi yêu cầu thêm sản phẩm, chờ Staff/Admin duyệt!");
        setName('');
        setImage('');
        setDescription('');
        nameRef.current?.focus();
      }
    } catch (err) {
      if (err.message === 'Failed to fetch') {
        console.log(err);
      } else {
        alert(err.message);
      }
    }
  };

  if (!user) {
    return (
      <div className='container text-center'>
        <h2 className='title mb-3'>Bạn cần đăng nhập để thêm sản phẩm</h2>
        <p className='text-secondary mb-4'>
          Khách (Guest) chỉ có thể xem sản phẩm. Vui lòng đăng nhập hoặc đăng ký tài khoản để tiếp tục.
        </p>
        <div className='d-flex justify-content-center gap-3'>
          <Link to='/signin' className='btn btn-primary'>
            Đăng nhập
          </Link>
          <Link to='/signup' className='btn btn-outline-light'>
            Đăng ký
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className='container'>
      <form className='sign-frame' onSubmit={(e) => { e.preventDefault(); handleAddProduct(); }}>
        <h2 className='title'>{isStaffOrAdmin ? 'Thêm sản phẩm' : 'Gửi yêu cầu thêm sản phẩm'}</h2>
        <div className='input-field'>
          <label>Tên sản phẩm</label>
          <input ref={nameRef} type="text" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className='input-field'>
          <label>Link ảnh</label>
          <input ref={imageRef} type="text" value={image} onChange={(e) => setImage(e.target.value)} />
        </div>
        <div className='input-field'>
          <label>Mô tả</label>
          <input ref={descriptionRef} type="text" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <button type="submit">
          {isStaffOrAdmin ? 'Thêm sản phẩm' : 'Gửi yêu cầu'}
        </button>
      </form>
    </div>
  );
}

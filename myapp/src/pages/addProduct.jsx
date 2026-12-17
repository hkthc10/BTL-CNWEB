import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './signin&signup.css';
import { callGraphQL } from '../api';
import { AppContext } from '../context/AppContext';

export default function AddProduct() {
  const [name, setName] = useState('');
  const [image, setImage] = useState('');
  const [description, setDescription] = useState('');
  const { user } = useContext(AppContext);
  const navigate = useNavigate();

  const isStaffOrAdmin = (user?.rank ?? 0) >= 1;

  const handleAddProduct = async () => {
    if (!user) {
      alert("Bạn cần đăng nhập trước!");
      return;
    }
    if (!name.trim()) {
      alert("Vui lòng nhập tên sản phẩm");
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
      }
    } catch (err) {
      if (err.message === 'Failed to fetch') {
        console.log(err);
      } else {
        alert(err.message);
      }
    }
  };

  return (
    <div className='container'>
      <div className='sign-frame'>
        <h2 className='title'>{isStaffOrAdmin ? 'Thêm sản phẩm' : 'Gửi yêu cầu thêm sản phẩm'}</h2>
        <div className='input-field'>
          <label>Tên sản phẩm</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className='input-field'>
          <label>Link ảnh</label>
          <input type="text" value={image} onChange={(e) => setImage(e.target.value)} />
        </div>
        <div className='input-field'>
          <label>Mô tả</label>
          <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <button onClick={handleAddProduct}>
          {isStaffOrAdmin ? 'Thêm sản phẩm' : 'Gửi yêu cầu'}
        </button>
      </div>
    </div>
  );
}

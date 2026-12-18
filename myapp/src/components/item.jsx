import { useNavigate } from 'react-router-dom';
import defaultImg from '../assets/DefaultImg.png'
import './item.css'
export default function Item({ id, src, name, description, createdAt }){
    const navigate = useNavigate();
    const dateText = createdAt ? new Date(createdAt).toLocaleDateString('vi-VN') : '';
    return(
        <div className="item-frame" onClick={() => navigate(`/itemDetail?id=${id}`)}>
            <img src={src || defaultImg} alt=""/>
            <div className="item-content-border">
                <div className='item-content'>
                <p className='fw-bold'>{name}</p>
                <p>{description}</p>
                {dateText && <p style={{ fontSize: '12px', color: '#cccccc', marginTop: '4px' }}>Ngày đăng: {dateText}</p>}
                </div>
            </div>
        </div>
    );
}
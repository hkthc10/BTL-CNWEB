import { useNavigate } from 'react-router-dom';
import defaultImg from '../assets/DefaultImg.png'
import './item.css'
export default function Item({ id, src, name, description }){
    const navigate = useNavigate();
    return(
        <div className="item-frame" onClick={() => navigate(`/itemDetail?id=${id}`)}>
            <img src={src || defaultImg} alt=""/>
            <div className="item-content-border">
                <div className='item-content'>
                <p>{name}</p>
                <p>{description}</p>
                </div>
            </div>
        </div>
    );
}
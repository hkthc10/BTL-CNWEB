import defaultImg from '../assets/DefaultImg.png'
import './item.css'
export default function Item({ src, name, description }){
    return(
        <div className="item-frame">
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
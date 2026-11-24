import { Link } from 'react-router-dom';
import './home.css'
import Item from '../components/item'
import png from '../assets/hero.png'
export default function Home() {
  const items = [
    {
      id: 1,
      name: "Chuột",
      description: null,
      image: png
    },
    {
      id: 2,
      name: "Cá",
      description: "Hah",
      image: png
    },
        {
      id: 2,
      name: "Cá",
      description: "Hah",
      image: png
    },
        {
      id: 2,
      name: "Cá",
      description: "Hah",
      image: png
    },
        {
      id: 2,
      name: "Cá",
      description: "Hah",
      image: png
    },
        {
      id: 2,
      name: "Cá",
      description: "Hah",
      image: png
    },
        {
      id: 2,
      name: "Cá",
      description: "Hah",
      image: png
    },
        {
      id: 2,
      name: "Cá",
      description: "Hah",
      image: png
    },
        {
      id: 2,
      name: "Cá",
      description: "Hah",
      image: png
    },
        {
      id: 2,
      name: "Cá",
      description: "Hah",
      image: png
    }
  ];
  return (
    <div>
      <div className='banner'>
        <h1>Chào mừng đến với Cửa hàng</h1>
        <p>Khám phá các thiết bị công nghệ mới nhất.</p>
      </div>
      <div className='quick-access'>
        {items.map((product) => (
          <Item src={product.image} name={product.name} description={product.description} />
        ))}
      </div>
      <Link to="/products">
        <button>Xem danh sách sản phẩm →</button>
      </Link>
      <div>

      </div>
    </div>
  );
}

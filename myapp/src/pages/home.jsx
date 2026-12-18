import { Link } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import './home.css';
import Item from '../components/item';
import { callGraphQL } from '../api';
import heroImg from '../assets/hero.png';

export default function Home() {
  const [products, setProducts] = useState([]);
  const carouselRef = useRef(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await callGraphQL(`
          query {
            products {
              id
              name
              image
              description
              createdAt
            }
          }
        `);
        setProducts((data.products || []).slice(-9).reverse());
      } catch (err) {
        if (err.message === 'Failed to fetch') {
          console.log(err);
        } else {
          alert(err.message);
        }
      }
    };

    fetchProducts();
  }, []);

  const slides = [];
  for (let i = 0; i < products.length; i += 3) {
    slides.push(products.slice(i, i + 3));
  }

  useEffect(() => {
    if (slides.length <= 1 || !carouselRef.current || !window.bootstrap?.Carousel) return;
    const carousel = new window.bootstrap.Carousel(carouselRef.current, {
      interval: 5000,
      ride: 'carousel',
    });
    carousel.cycle();
    return () => carousel.dispose();
  }, [slides.length]);

  return (
    <div>
      <div className='banner'>
        <div className='banner-text'>
          <h1>Chào mừng đến với Cửa hàng</h1>
          <p>Khám phá các thiết bị công nghệ mới nhất.</p>
          <Link to="/products" className="btn btn-outline-light btn-sm">
            Xem danh sách sản phẩm →
          </Link>
        </div>
        <img src={heroImg} alt="Banner" className="banner-img" />
      </div>
      <div className='recent-section'>
        <Link to="/products" className='recent-title'>
          <h2>Sản phẩm gần đây →</h2>
        </Link>
        {slides.length > 0 ? (
          <div
            ref={carouselRef}
            id="recentProductsCarousel"
            className="carousel slide recent-carousel"
            data-bs-ride="carousel"
            data-bs-interval="5000"
          >
            <div className="carousel-inner">
              {slides.map((group, idx) => (
                <div key={idx} className={`carousel-item ${idx === 0 ? 'active' : ''}`}>
                  <div className="d-flex flex-nowrap justify-content-center gap-4 py-2">
                    {group.map((product) => (
                      <Item
                        key={product.id}
                        id={product.id}
                        src={product.image}
                        name={product.name}
                        description={product.description}
                        createdAt={product.createdAt}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <button
              className="carousel-control-prev"
              type="button"
              data-bs-target="#recentProductsCarousel"
              data-bs-slide="prev"
            >
              <span className="carousel-control-prev-icon" aria-hidden="true" />
              <span className="visually-hidden">Previous</span>
            </button>
            <button
              className="carousel-control-next"
              type="button"
              data-bs-target="#recentProductsCarousel"
              data-bs-slide="next"
            >
              <span className="carousel-control-next-icon" aria-hidden="true" />
              <span className="visually-hidden">Next</span>
            </button>

            <div className="carousel-indicators">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  data-bs-target="#recentProductsCarousel"
                  data-bs-slide-to={idx}
                  className={idx === 0 ? 'active' : ''}
                  aria-current={idx === 0 ? 'true' : undefined}
                  aria-label={`Slide ${idx + 1}`}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="recent-carousel text-center text-secondary py-4">
            Chưa có sản phẩm nào.
          </div>
        )}
      </div>
    </div>
  );
}

import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { callGraphQL } from '../api';
import Item from '../components/item';
import { AppContext } from '../context/AppContext';

export default function Favorites() {
  const { favorites } = useContext(AppContext);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await callGraphQL(`
          query {
            products {
              id
              name
              image
              description
              createdAt
              category
              brand
              price
              sponsored
              views
              avgRating
              reviewCount
            }
          }
        `);
        if (!cancelled) setProducts(data.products || []);
      } catch (err) {
        if (!cancelled) alert(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const favProducts = products.filter((p) => favorites.includes(String(p.id)));

  if (loading) {
    return (
      <div className="text-center py-5 text-secondary">
        <div className="spinner-border text-primary mb-3" role="status" />
        <p className="mb-0">Đang tải danh sách yêu thích...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h2 className="h3 fw-bold mb-1">Sản phẩm đã lưu ({favProducts.length})</h2>
          <p className="text-secondary small mb-0">
            Danh sách các sản phẩm bạn quan tâm để dễ dàng xem lại hoặc đưa vào bảng so sánh.
          </p>
        </div>
        <Link to="/compare" className="btn btn-outline-primary btn-sm">
          ⚖ Đi tới bảng so sánh
        </Link>
      </div>

      {favProducts.length === 0 ? (
        <div className="card bg-body-tertiary border-secondary-subtle text-center py-5">
          <div className="card-body">
            <h5 className="mb-2">Bạn chưa lưu sản phẩm yêu thích nào</h5>
            <p className="text-secondary small mb-3">
              Bấm biểu tượng ♡ trên bất kỳ sản phẩm nào để lưu lại xem sau.
            </p>
            <Link to="/products" className="btn btn-primary btn-sm">
              Xem danh mục sản phẩm →
            </Link>
          </div>
        </div>
      ) : (
        <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-4">
          {favProducts.map((product) => (
            <div className="col" key={product.id}>
              <Item
                id={product.id}
                src={product.image}
                name={product.name}
                description={product.description}
                createdAt={product.createdAt}
                category={product.category}
                brand={product.brand}
                price={product.price}
                sponsored={product.sponsored}
                views={product.views}
                avgRating={product.avgRating}
                reviewCount={product.reviewCount}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

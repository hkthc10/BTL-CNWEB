import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { callGraphQL } from '../api';
import { AppContext } from '../context/AppContext';
import Item from '../components/item';
import defaultImg from '../assets/DefaultImg.png';
import { canDeleteProduct, canManageProducts, formatDate, formatImageSrc } from '../utils/roles';

export default function ItemDetail() {
  const [searchParams] = useSearchParams();
  const id = searchParams.get('id');
  const navigate = useNavigate();
  const { user } = useContext(AppContext);

  const [item, setItem] = useState(null);
  const [otherProducts, setOtherProducts] = useState([]);
  const [loading, setLoading] = useState(() => Boolean(id));
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [saving, setSaving] = useState(false);

  const allowEdit = canManageProducts(user);
  const allowDelete = canDeleteProduct(user);

  useEffect(() => {
    if (!id) return;

    let cancelled = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });

    (async () => {
      try {
        const data = await callGraphQL(
          `query($id: ID!) {
            product(id: $id) {
              id
              name
              image
              description
              createdAt
            }
            products {
              id
              name
              image
              description
              createdAt
            }
          }`,
          { id }
        );
        if (cancelled) return;
        setIsEditing(false);
        if (data.product) {
          setItem(data.product);
          setEditName(data.product.name || '');
          setEditDesc(data.product.description || '');
        } else {
          setItem(null);
        }
        const others = (data.products || [])
          .filter((p) => String(p.id) !== String(id))
          .slice(0, 4);
        setOtherProducts(others);
      } catch (err) {
        if (!cancelled) alert(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editName.trim()) {
      alert('Tên sản phẩm không được để trống');
      return;
    }
    setSaving(true);
    try {
      const data = await callGraphQL(
        `mutation EditProduct($id: ID!, $name: String!, $description: String) {
          editProduct(id: $id, name: $name, description: $description) {
            id
            name
            image
            description
            createdAt
          }
        }`,
        {
          id,
          name: editName.trim(),
          description: editDesc.trim(),
        }
      );
      setItem(data.editProduct);
      setIsEditing(false);
      alert('Đã cập nhật thông tin sản phẩm!');
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa sản phẩm "${item?.name}"?`)) {
      return;
    }
    try {
      await callGraphQL(
        `mutation DelProduct($id: ID!) {
          delProduct(id: $id)
        }`,
        { id }
      );
      alert('Đã xóa sản phẩm!');
      navigate('/products');
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5 text-secondary">
        <div className="spinner-border text-primary mb-3" role="status" />
        <p className="mb-0">Đang tải thông tin sản phẩm...</p>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="card bg-body-tertiary border-secondary-subtle text-center py-5">
        <div className="card-body">
          <p className="text-danger fs-5 mb-3">Không tìm thấy sản phẩm.</p>
          <button className="btn btn-outline-light btn-sm" onClick={() => navigate('/products')}>
            ← Quay lại danh mục
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Breadcrumb điều hướng */}
      <nav aria-label="breadcrumb" className="mb-4">
        <ol className="breadcrumb mb-0 small">
          <li className="breadcrumb-item">
            <Link to="/" className="text-decoration-none">Trang chủ</Link>
          </li>
          <li className="breadcrumb-item">
            <Link to="/products" className="text-decoration-none">Sản phẩm</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            {item.name}
          </li>
        </ol>
      </nav>

      {/* Thông tin chi tiết sản phẩm */}
      <div className="card bg-body-tertiary border-secondary-subtle mb-5">
        <div className="card-body p-4">
          <div className="row g-4 align-items-start">
            <div className="col-12 col-md-5">
              <div className="ratio ratio-4x3 rounded-3 overflow-hidden bg-dark border border-secondary-subtle">
                <img
                  src={formatImageSrc(item.image) || defaultImg}
                  alt={item.name}
                  className="w-100 h-100 object-fit-cover"
                />
              </div>
            </div>

            <div className="col-12 col-md-7">
              {isEditing ? (
                <form onSubmit={handleSaveEdit}>
                  <h4 className="fw-bold mb-3">Chỉnh sửa thông tin sản phẩm</h4>
                  <div className="mb-3">
                    <label className="form-label">Tên sản phẩm</label>
                    <input
                      type="text"
                      className="form-control"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Mô tả sản phẩm</label>
                    <textarea
                      className="form-control"
                      rows={5}
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                    />
                  </div>
                  <div className="d-flex gap-2">
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                      {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => {
                        setIsEditing(false);
                        setEditName(item.name || '');
                        setEditDesc(item.description || '');
                      }}
                    >
                      Hủy
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <h1 className="h2 fw-bold mb-2">{item.name}</h1>
                  {formatDate(item.createdAt) && (
                    <p className="text-secondary small mb-3">
                      Ngày đăng: {formatDate(item.createdAt)}
                    </p>
                  )}

                  <div className="mb-4">
                    <h6 className="text-uppercase text-secondary small fw-semibold mb-2">
                      Thông tin sản phẩm
                    </h6>
                    <p className="mb-0 lh-lg" style={{ whiteSpace: 'pre-line' }}>
                      {item.description || 'Chưa có thông tin mô tả cho sản phẩm này.'}
                    </p>
                  </div>

                  <div className="d-flex flex-wrap gap-2 pt-3 border-top border-secondary-subtle">
                    <button
                      className="btn btn-outline-secondary btn-sm"
                      onClick={() => navigate('/products')}
                    >
                      ← Danh mục sản phẩm
                    </button>
                    {allowEdit && (
                      <button
                        className="btn btn-outline-warning btn-sm"
                        onClick={() => setIsEditing(true)}
                      >
                        Chỉnh sửa thông tin
                      </button>
                    )}
                    {allowDelete && (
                      <button className="btn btn-outline-danger btn-sm" onClick={handleDelete}>
                        Xóa sản phẩm
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sản phẩm khác */}
      {otherProducts.length > 0 && (
        <section>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="h5 fw-bold mb-0">Sản phẩm khác</h2>
            <Link to="/products" className="text-decoration-none small fw-semibold">
              Xem tất cả →
            </Link>
          </div>
          <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">
            {otherProducts.map((p) => (
              <div className="col" key={p.id}>
                <Item
                  id={p.id}
                  src={p.image}
                  name={p.name}
                  description={p.description}
                  createdAt={p.createdAt}
                />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

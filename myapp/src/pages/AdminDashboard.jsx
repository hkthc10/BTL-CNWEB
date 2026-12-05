import { useCallback, useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { callGraphQL } from '../api';
import { AppContext } from '../context/AppContext';
import defaultImg from '../assets/DefaultImg.png';
import {
  ROLES,
  canDeleteProduct,
  canManageUsers,
  formatDate,
  formatImageSrc,
  getRoleBadgeClass,
  getRoleLabel,
} from '../utils/roles';

const ADMIN_PRODUCTS_PER_PAGE = 6;

export default function AdminDashboard() {
  const { user } = useContext(AppContext);
  const isUserAdmin = canManageUsers(user);
  const allowDeleteProduct = canDeleteProduct(user);

  const [activeTab, setActiveTab] = useState('products');

  const [products, setProducts] = useState([]);
  const [productPage, setProductPage] = useState(1);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [productName, setProductName] = useState('');
  const [productDesc, setProductDesc] = useState('');
  const [productImageBase64, setProductImageBase64] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [savingProduct, setSavingProduct] = useState(false);

  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [rankDrafts, setRankDrafts] = useState({});

  const loadProductsData = useCallback(async () => {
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
    return data.products || [];
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const list = await loadProductsData();
      setProducts(list);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoadingProducts(false);
    }
  }, [loadProductsData]);

  const loadUsersData = useCallback(async () => {
    const data = await callGraphQL(`
      query {
        users {
          id
          name
          email
          rank
          roleName
        }
      }
    `);
    return data.users || [];
  }, []);

  const applyUsersList = useCallback((list) => {
    setUsers(list);
    const drafts = {};
    list.forEach((u) => {
      drafts[u.id] = u.rank;
    });
    setRankDrafts(drafts);
  }, []);

  const fetchUsers = useCallback(async () => {
    if (!isUserAdmin) return;
    setLoadingUsers(true);
    try {
      const list = await loadUsersData();
      applyUsersList(list);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoadingUsers(false);
    }
  }, [isUserAdmin, loadUsersData, applyUsersList]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await loadProductsData();
        if (!cancelled) setProducts(list);
      } catch (err) {
        if (!cancelled) alert(err.message);
      } finally {
        if (!cancelled) setLoadingProducts(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadProductsData]);

  useEffect(() => {
    if (activeTab !== 'users' || !isUserAdmin) return;
    let cancelled = false;
    (async () => {
      try {
        const list = await loadUsersData();
        if (!cancelled) applyUsersList(list);
      } catch (err) {
        if (!cancelled) alert(err.message);
      } finally {
        if (!cancelled) setLoadingUsers(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeTab, isUserAdmin, loadUsersData, applyUsersList]);

  const resetProductForm = () => {
    setEditingId(null);
    setProductName('');
    setProductDesc('');
    setProductImageBase64(null);
    setImagePreview('');
  };

  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || '');
      setImagePreview(result);
      const rawBase64 = result.includes(',') ? result.split(',')[1] : result;
      setProductImageBase64(rawBase64);
    };
    reader.readAsDataURL(file);
  };

  const handleStartEdit = (product) => {
    setEditingId(product.id);
    setProductName(product.name || '');
    setProductDesc(product.description || '');
    setProductImageBase64(null);
    setImagePreview(formatImageSrc(product.image));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    if (!productName.trim()) {
      alert('Vui lòng nhập tên sản phẩm');
      return;
    }

    setSavingProduct(true);
    try {
      if (editingId) {
        await callGraphQL(
          `mutation EditProduct($id: ID!, $name: String!, $image: String, $description: String) {
            editProduct(id: $id, name: $name, image: $image, description: $description) {
              id
            }
          }`,
          {
            id: editingId,
            name: productName.trim(),
            image: productImageBase64,
            description: productDesc.trim(),
          }
        );
        alert('Cập nhật sản phẩm thành công!');
      } else {
        await callGraphQL(
          `mutation AddProduct($name: String!, $image: String, $description: String) {
            addProduct(name: $name, image: $image, description: $description) {
              id
            }
          }`,
          {
            name: productName.trim(),
            image: productImageBase64,
            description: productDesc.trim(),
          }
        );
        alert('Thêm sản phẩm thành công!');
      }
      resetProductForm();
      fetchProducts();
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (product) => {
    if (!allowDeleteProduct) return;
    if (!window.confirm(`Bạn có chắc chắn muốn xóa sản phẩm "${product.name}"?`)) {
      return;
    }
    try {
      await callGraphQL(
        `mutation DelProduct($id: ID!) {
          delProduct(id: $id)
        }`,
        { id: product.id }
      );
      if (editingId === product.id) resetProductForm();
      fetchProducts();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleUpdateUserRank = async (targetUser) => {
    const newRank = Number(rankDrafts[targetUser.id]);
    try {
      await callGraphQL(
        `mutation SetUserRank($identify: Identify!, $rank: Int!) {
          setUserRank(identify: $identify, rank: $rank)
        }`,
        {
          identify: { email: targetUser.email },
          rank: newRank,
        }
      );
      alert(`Đã cập nhật quyền cho ${targetUser.name}`);
      fetchUsers();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteUser = async (targetUser) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa tài khoản "${targetUser.name}"?`)) {
      return;
    }
    try {
      await callGraphQL(
        `mutation DeleteUser($id: Int!) {
          deleteUser(id: $id)
        }`,
        { id: targetUser.id }
      );
      fetchUsers();
    } catch (err) {
      alert(err.message);
    }
  };

  const totalProductPages = Math.max(1, Math.ceil(products.length / ADMIN_PRODUCTS_PER_PAGE));
  const safeProductPage = Math.min(productPage, totalProductPages);
  const startIdx = (safeProductPage - 1) * ADMIN_PRODUCTS_PER_PAGE;
  const paginatedProducts = products.slice(startIdx, startIdx + ADMIN_PRODUCTS_PER_PAGE);

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h2 className="h3 fw-bold mb-0">
          {isUserAdmin ? 'Quản trị hệ thống' : 'Quản lý sản phẩm'}
        </h2>
        <span className={getRoleBadgeClass(user?.rank)}>{getRoleLabel(user?.rank)}</span>
      </div>

      {isUserAdmin && (
        <ul className="nav nav-pills mb-4 gap-2">
          <li className="nav-item">
            <button
              type="button"
              className={`nav-link ${
                activeTab === 'products'
                  ? 'active'
                  : 'bg-body-tertiary text-body border border-secondary-subtle'
              }`}
              onClick={() => setActiveTab('products')}
            >
              Sản phẩm
            </button>
          </li>
          <li className="nav-item">
            <button
              type="button"
              className={`nav-link ${
                activeTab === 'users'
                  ? 'active'
                  : 'bg-body-tertiary text-body border border-secondary-subtle'
              }`}
              onClick={() => {
                setLoadingUsers(true);
                setActiveTab('users');
              }}
            >
              Người dùng
            </button>
          </li>
        </ul>
      )}

      {activeTab === 'products' && (
        <div className="row g-4">
          <div className="col-12 col-lg-4">
            <div className="card bg-body-tertiary border-secondary-subtle">
              <div className="card-header fw-semibold">
                {editingId ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm'}
              </div>
              <div className="card-body">
                <form onSubmit={handleSubmitProduct}>
                  <div className="mb-3">
                    <label className="form-label">Tên sản phẩm</label>
                    <input
                      type="text"
                      className="form-control"
                      value={productName}
                      onChange={(e) => setProductName(e.target.value)}
                      placeholder="Nhập tên sản phẩm..."
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Mô tả</label>
                    <textarea
                      className="form-control"
                      rows={3}
                      value={productDesc}
                      onChange={(e) => setProductDesc(e.target.value)}
                      placeholder="Nhập mô tả..."
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Hình ảnh</label>
                    <input
                      type="file"
                      accept="image/*"
                      className="form-control"
                      onChange={handleImageFileChange}
                    />
                    {imagePreview && (
                      <div className="mt-2">
                        <img
                          src={imagePreview}
                          alt="Xem trước"
                          className="rounded border border-secondary-subtle object-fit-cover"
                          style={{ width: 80, height: 80 }}
                        />
                      </div>
                    )}
                  </div>
                  <div className="d-flex gap-2">
                    <button type="submit" className="btn btn-primary flex-grow-1" disabled={savingProduct}>
                      {savingProduct ? 'Đang lưu...' : editingId ? 'Lưu thay đổi' : '+ Thêm sản phẩm'}
                    </button>
                    {editingId && (
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={resetProductForm}
                      >
                        Hủy
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-8">
            <div className="card bg-body-tertiary border-secondary-subtle">
              <div className="card-header fw-semibold d-flex justify-content-between align-items-center">
                <span>Danh sách sản phẩm ({products.length})</span>
              </div>

              {loadingProducts ? (
                <div className="p-4 text-center text-secondary">Đang tải...</div>
              ) : products.length === 0 ? (
                <div className="p-4 text-center text-secondary">Chưa có sản phẩm nào.</div>
              ) : (
                <>
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead>
                        <tr>
                          <th style={{ width: 55 }}>#</th>
                          <th style={{ width: 68 }}>Ảnh</th>
                          <th>Tên sản phẩm</th>
                          <th>Mô tả</th>
                          <th style={{ width: 115 }}>Ngày đăng</th>
                          <th className="text-end" style={{ width: allowDeleteProduct ? 185 : 130 }}>
                            Thao tác
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedProducts.map((p, idx) => (
                          <tr key={p.id}>
                            <td className="text-secondary">{startIdx + idx + 1}</td>
                            <td>
                              <img
                                src={formatImageSrc(p.image) || defaultImg}
                                alt={p.name}
                                className="rounded object-fit-cover border border-secondary-subtle"
                                style={{ width: 48, height: 48 }}
                              />
                            </td>
                            <td className="fw-semibold">{p.name}</td>
                            <td className="text-secondary small">{p.description || '—'}</td>
                            <td className="text-secondary small text-nowrap">
                              {formatDate(p.createdAt) || '—'}
                            </td>
                            <td className="text-end">
                              <div className="d-inline-flex gap-1">
                                <Link
                                  to={`/itemDetail?id=${p.id}`}
                                  className="btn btn-outline-secondary btn-sm"
                                >
                                  Xem
                                </Link>
                                <button
                                  className="btn btn-outline-warning btn-sm"
                                  onClick={() => handleStartEdit(p)}
                                >
                                  Sửa
                                </button>
                                {allowDeleteProduct && (
                                  <button
                                    className="btn btn-outline-danger btn-sm"
                                    onClick={() => handleDeleteProduct(p)}
                                  >
                                    Xóa
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {totalProductPages > 1 && (
                    <div className="card-footer bg-transparent border-top border-secondary-subtle">
                      <ul className="pagination pagination-sm justify-content-center mb-0">
                        <li className={`page-item ${safeProductPage === 1 ? 'disabled' : ''}`}>
                          <button
                            className="page-link"
                            onClick={() => setProductPage(safeProductPage - 1)}
                            disabled={safeProductPage === 1}
                          >
                            Trước
                          </button>
                        </li>
                        {Array.from({ length: totalProductPages }, (_, i) => i + 1).map((page) => (
                          <li
                            key={page}
                            className={`page-item ${page === safeProductPage ? 'active' : ''}`}
                          >
                            <button className="page-link" onClick={() => setProductPage(page)}>
                              {page}
                            </button>
                          </li>
                        ))}
                        <li
                          className={`page-item ${
                            safeProductPage === totalProductPages ? 'disabled' : ''
                          }`}
                        >
                          <button
                            className="page-link"
                            onClick={() => setProductPage(safeProductPage + 1)}
                            disabled={safeProductPage === totalProductPages}
                          >
                            Sau
                          </button>
                        </li>
                      </ul>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && isUserAdmin && (
        <div className="card bg-body-tertiary border-secondary-subtle">
          <div className="card-header d-flex justify-content-between align-items-center">
            <span className="fw-semibold">Danh sách tài khoản ({users.length})</span>
            <button className="btn btn-outline-secondary btn-sm" onClick={fetchUsers}>
              Làm mới
            </button>
          </div>

          {loadingUsers ? (
            <div className="p-4 text-center text-secondary">Đang tải...</div>
          ) : users.length === 0 ? (
            <div className="p-4 text-center text-secondary">Chưa có người dùng nào.</div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead>
                  <tr>
                    <th style={{ width: 60 }}>#</th>
                    <th>Họ tên</th>
                    <th>Email</th>
                    <th>Vai trò</th>
                    <th style={{ width: 200 }}>Phân quyền</th>
                    <th className="text-end" style={{ width: 150 }}>
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u, idx) => {
                    const isSelf = u.id === user?.id;
                    const draftRank = rankDrafts[u.id] ?? u.rank;
                    return (
                      <tr key={u.id}>
                        <td className="text-secondary">{idx + 1}</td>
                        <td className="fw-semibold">
                          {u.name}{' '}
                          {isSelf && <span className="badge text-bg-info ms-1">Bạn</span>}
                        </td>
                        <td className="text-secondary">{u.email}</td>
                        <td>
                          <span className={getRoleBadgeClass(u.rank)}>
                            {getRoleLabel(u.rank)}
                          </span>
                        </td>
                        <td>
                          <select
                            className="form-select form-select-sm"
                            value={draftRank}
                            disabled={isSelf}
                            onChange={(e) =>
                              setRankDrafts((prev) => ({
                                ...prev,
                                [u.id]: Number(e.target.value),
                              }))
                            }
                          >
                            <option value={ROLES.USER}>Người dùng</option>
                            <option value={ROLES.COLLABORATOR}>Cộng tác viên</option>
                            <option value={ROLES.ADMIN}>Admin</option>
                          </select>
                        </td>
                        <td className="text-end">
                          <div className="d-inline-flex gap-1">
                            <button
                              className="btn btn-primary btn-sm"
                              disabled={isSelf || draftRank === u.rank}
                              onClick={() => handleUpdateUserRank(u)}
                            >
                              Lưu
                            </button>
                            <button
                              className="btn btn-outline-danger btn-sm"
                              disabled={isSelf}
                              onClick={() => handleDeleteUser(u)}
                            >
                              Xóa
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { callGraphQL, IS_DEMO_MODE } from '../api';
import { AppContext } from '../context/AppContext';
import defaultImg from '../assets/DefaultImg.png';
import { generateProductDraftWithAI } from '../utils/aiAdvisor';
import {
  PRODUCT_CATEGORIES,
  ROLES,
  canDeleteProduct,
  canManageUsers,
  formatDate,
  formatImageSrc,
  formatPrice,
  getRoleBadgeClass,
  getRoleLabel,
} from '../utils/roles';

const ADMIN_PRODUCTS_PER_PAGE = 6;

export default function AdminDashboard() {
  const { user, showToast } = useContext(AppContext);
  const isUserAdmin = canManageUsers(user);
  const allowDeleteProduct = canDeleteProduct(user);
  const fileInputRef = useRef(null);

  const [activeTab, setActiveTab] = useState('products');

  // KPI vận hành
  const [stats, setStats] = useState(null);

  // Sản phẩm
  const [products, setProducts] = useState([]);
  const [productPage, setProductPage] = useState(1);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [productName, setProductName] = useState('');
  const [productCategory, setProductCategory] = useState('Laptop');
  const [productBrand, setProductBrand] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [productDesc, setProductDesc] = useState('');
  const [productSpecs, setProductSpecs] = useState('');
  const [productBuyUrl, setProductBuyUrl] = useState('');
  const [productSponsored, setProductSponsored] = useState(false);
  const [productImageBase64, setProductImageBase64] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [savingProduct, setSavingProduct] = useState(false);
  const [generatingAi, setGeneratingAi] = useState(false);

  // Người dùng
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [rankDrafts, setRankDrafts] = useState({});

  // Đối tác & Bản tin
  const [inquiries, setInquiries] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [loadingPartners, setLoadingPartners] = useState(false);

  const loadProductsAndStats = useCallback(async () => {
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
          specs
          buyUrl
          sponsored
          views
          clicks
          avgRating
          reviewCount
        }
        siteStats {
          totalProducts
          totalViews
          totalPartnerClicks
          totalReviews
          totalInquiries
          totalSubscribers
          avgRating
        }
      }
    `);
    return {
      products: data.products || [],
      stats: data.siteStats || null,
    };
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const res = await loadProductsAndStats();
      setProducts(res.products);
      setStats(res.stats);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoadingProducts(false);
    }
  }, [loadProductsAndStats]);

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

  const loadPartnersData = useCallback(async () => {
    const data = await callGraphQL(`
      query {
        inquiries {
          id
          name
          email
          organization
          type
          message
          status
          createdAt
        }
        subscribers {
          id
          email
          createdAt
        }
      }
    `);
    return {
      inquiries: data.inquiries || [],
      subscribers: data.subscribers || [],
    };
  }, []);

  const fetchPartners = useCallback(async () => {
    if (!isUserAdmin) return;
    setLoadingPartners(true);
    try {
      const res = await loadPartnersData();
      setInquiries(res.inquiries);
      setSubscribers(res.subscribers);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoadingPartners(false);
    }
  }, [isUserAdmin, loadPartnersData]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await loadProductsAndStats();
        if (!cancelled) {
          setProducts(res.products);
          setStats(res.stats);
        }
      } catch (err) {
        if (!cancelled) alert(err.message);
      } finally {
        if (!cancelled) setLoadingProducts(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadProductsAndStats]);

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

  useEffect(() => {
    if (activeTab !== 'partners' || !isUserAdmin) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await loadPartnersData();
        if (!cancelled) {
          setInquiries(res.inquiries);
          setSubscribers(res.subscribers);
        }
      } catch (err) {
        if (!cancelled) alert(err.message);
      } finally {
        if (!cancelled) setLoadingPartners(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeTab, isUserAdmin, loadPartnersData]);

  const resetProductForm = () => {
    setEditingId(null);
    setProductName('');
    setProductCategory('Laptop');
    setProductBrand('');
    setProductPrice('');
    setProductDesc('');
    setProductSpecs('');
    setProductBuyUrl('');
    setProductSponsored(false);
    setProductImageBase64(null);
    setImagePreview('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = String(reader.result || '');
      const img = new Image();
      img.onload = () => {
        const maxW = 900;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/jpeg', 0.82);
        setImagePreview(compressed);
        const rawBase64 = compressed.includes(',') ? compressed.split(',')[1] : compressed;
        setProductImageBase64(rawBase64);
      };
      img.onerror = () => {
        setImagePreview(dataUrl);
        const rawBase64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
        setProductImageBase64(rawBase64);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleStartEdit = (product) => {
    setEditingId(product.id);
    setProductName(product.name || '');
    setProductCategory(product.category || 'Khác');
    setProductBrand(product.brand || '');
    setProductPrice(product.price ? String(product.price) : '');
    setProductDesc(product.description || '');
    setProductSpecs(product.specs || '');
    setProductBuyUrl(product.buyUrl || '');
    setProductSponsored(Boolean(product.sponsored));
    setProductImageBase64(null);
    setImagePreview(formatImageSrc(product.image));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAiGenerateContent = async () => {
    if (!productName.trim()) {
      alert('Hãy nhập Tên sản phẩm trước để AI gợi ý mô tả & thông số!');
      return;
    }
    setGeneratingAi(true);
    try {
      const draft = await generateProductDraftWithAI(productName, productCategory, productBrand);
      setProductDesc(draft.description);
      setProductSpecs(draft.specs);
    } catch (err) {
      alert(err.message);
    } finally {
      setGeneratingAi(false);
    }
  };

  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    if (!productName.trim()) {
      alert('Vui lòng nhập tên sản phẩm');
      return;
    }

    setSavingProduct(true);
    try {
      const vars = {
        name: productName.trim(),
        image: productImageBase64,
        description: productDesc.trim(),
        category: productCategory,
        brand: productBrand.trim(),
        price: Number(productPrice) || 0,
        specs: productSpecs.trim(),
        buyUrl: productBuyUrl.trim(),
        sponsored: productSponsored,
      };

      if (editingId) {
        await callGraphQL(
          `mutation EditProduct(
            $id: ID!, $name: String!, $image: String, $description: String,
            $category: String, $brand: String, $price: Int,
            $specs: String, $buyUrl: String, $sponsored: Boolean
          ) {
            editProduct(
              id: $id, name: $name, image: $image, description: $description,
              category: $category, brand: $brand, price: $price,
              specs: $specs, buyUrl: $buyUrl, sponsored: $sponsored
            ) { id }
          }`,
          { id: editingId, ...vars }
        );
        showToast('Cập nhật sản phẩm thành công!', 'success');
      } else {
        await callGraphQL(
          `mutation AddProduct(
            $name: String!, $image: String, $description: String,
            $category: String, $brand: String, $price: Int,
            $specs: String, $buyUrl: String, $sponsored: Boolean
          ) {
            addProduct(
              name: $name, image: $image, description: $description,
              category: $category, brand: $brand, price: $price,
              specs: $specs, buyUrl: $buyUrl, sponsored: $sponsored
            ) { id }
          }`,
          vars
        );
        showToast('Thêm sản phẩm thành công!', 'success');
      }
      resetProductForm();
      fetchProducts();
    } catch (err) {
      showToast(err.message, 'danger');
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
        `mutation DelProduct($id: ID!) { delProduct(id: $id) }`,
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
        { identify: { email: targetUser.email }, rank: newRank }
      );
      showToast(`Đã cập nhật quyền cho ${targetUser.name}`, 'success');
      fetchUsers();
    } catch (err) {
      showToast(err.message, 'danger');
    }
  };

  const handleDeleteUser = async (targetUser) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa tài khoản "${targetUser.name}"?`)) {
      return;
    }
    try {
      await callGraphQL(
        `mutation DeleteUser($id: Int!) { deleteUser(id: $id) }`,
        { id: targetUser.id }
      );
      fetchUsers();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleToggleInquiryStatus = async (inquiry) => {
    const nextStatus = inquiry.status === 'Đã liên hệ' ? 'Mới' : 'Đã liên hệ';
    try {
      await callGraphQL(
        `mutation UpdateInquiry($id: ID!, $status: String!) {
          updateInquiryStatus(id: $id, status: $status)
        }`,
        { id: inquiry.id, status: nextStatus }
      );
      fetchPartners();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      stats,
      products: products.map((p) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        brand: p.brand,
        price: p.price,
        description: p.description,
        specs: p.specs,
        buyUrl: p.buyUrl,
        sponsored: p.sponsored,
        views: p.views,
        clicks: p.clicks,
        createdAt: p.createdAt,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup-sanpham-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Đã tải xuống tệp sao lưu JSON!', 'success');
  };

  const handleResetDemoData = () => {
    if (!window.confirm('Khôi phục toàn bộ dữ liệu mẫu ban đầu của chế độ Demo?')) return;
    [
      'cnweb_demo_products_v3',
      'cnweb_demo_users_v3',
      'cnweb_demo_reviews_v3',
      'cnweb_demo_inquiries_v3',
      'cnweb_demo_subscribers_v3',
    ].forEach((k) => localStorage.removeItem(k));
    showToast('Đã khôi phục dữ liệu mẫu (16 SP, 10 người dùng)!', 'info');
    fetchProducts();
    if (activeTab === 'users') fetchUsers();
    if (activeTab === 'partners') fetchPartners();
  };

  const categoryBreakdown = Object.values(
    products.reduce((acc, p) => {
      const cat = p.category || 'Khác';
      if (!acc[cat]) acc[cat] = { name: cat, count: 0, views: 0, clicks: 0 };
      acc[cat].count += 1;
      acc[cat].views += Number(p.views || 0);
      acc[cat].clicks += Number(p.clicks || 0);
      return acc;
    }, {})
  ).sort((a, b) => b.views - a.views);
  const maxAdminCatViews = Math.max(1, ...categoryBreakdown.map((c) => c.views));

  const totalProductPages = Math.max(1, Math.ceil(products.length / ADMIN_PRODUCTS_PER_PAGE));
  const safeProductPage = Math.min(productPage, totalProductPages);
  const startIdx = (safeProductPage - 1) * ADMIN_PRODUCTS_PER_PAGE;
  const paginatedProducts = products.slice(startIdx, startIdx + ADMIN_PRODUCTS_PER_PAGE);

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div className="d-flex align-items-center gap-2">
          <h2 className="h3 fw-bold mb-0">
            {isUserAdmin ? 'Quản trị & Vận hành hệ thống' : 'Quản lý sản phẩm'}
          </h2>
          <span className={getRoleBadgeClass(user?.rank)}>{getRoleLabel(user?.rank)}</span>
        </div>
        <div className="d-flex flex-wrap gap-2">
          {IS_DEMO_MODE && isUserAdmin && (
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={handleResetDemoData}
            >
              ↻ Khôi phục dữ liệu mẫu
            </button>
          )}
          <button type="button" className="btn btn-outline-primary btn-sm" onClick={handleExportBackup}>
            ⬇ Sao lưu dữ liệu (JSON)
          </button>
        </div>
      </div>

      {/* Thống kê duy trì & hiệu quả trang web */}
      {stats && (
        <div className="row g-3 mb-4">
          <div className="col-6 col-md-4 col-lg-2">
            <div className="card bg-body-tertiary border-secondary-subtle text-center p-3 h-100">
              <div className="fs-4 fw-bold text-primary">{stats.totalProducts}</div>
              <div className="small text-secondary">Sản phẩm</div>
            </div>
          </div>
          <div className="col-6 col-md-4 col-lg-2">
            <div className="card bg-body-tertiary border-secondary-subtle text-center p-3 h-100">
              <div className="fs-4 fw-bold text-info">{stats.totalViews}</div>
              <div className="small text-secondary">Lượt xem</div>
            </div>
          </div>
          <div className="col-6 col-md-4 col-lg-2">
            <div className="card bg-body-tertiary border-secondary-subtle text-center p-3 h-100">
              <div className="fs-4 fw-bold text-success">{stats.totalPartnerClicks}</div>
              <div className="small text-secondary">Click đối tác</div>
            </div>
          </div>
          <div className="col-6 col-md-4 col-lg-2">
            <div className="card bg-body-tertiary border-secondary-subtle text-center p-3 h-100">
              <div className="fs-4 fw-bold text-warning">{stats.totalReviews}</div>
              <div className="small text-secondary">Đánh giá</div>
            </div>
          </div>
          <div className="col-6 col-md-4 col-lg-2">
            <div className="card bg-body-tertiary border-secondary-subtle text-center p-3 h-100">
              <div className="fs-4 fw-bold text-danger">{stats.totalInquiries}</div>
              <div className="small text-secondary">Đề xuất hợp tác</div>
            </div>
          </div>
          <div className="col-6 col-md-4 col-lg-2">
            <div className="card bg-body-tertiary border-secondary-subtle text-center p-3 h-100">
              <div className="fs-4 fw-bold">{stats.totalSubscribers}</div>
              <div className="small text-secondary">Đăng ký bản tin</div>
            </div>
          </div>
        </div>
      )}

      {/* Biểu đồ phân bố danh mục */}
      {categoryBreakdown.length > 0 && (
        <div className="card bg-body-tertiary border-secondary-subtle mb-4">
          <div className="card-header fw-semibold small d-flex justify-content-between align-items-center">
            <span>📊 Phân bố lượt xem & click đối tác theo Danh mục</span>
            <Link to="/rankings" className="text-decoration-none">Xem bảng xếp hạng →</Link>
          </div>
          <div className="card-body py-3">
            <div className="row g-3">
              {categoryBreakdown.map((c) => (
                <div className="col-md-6 col-lg-4" key={c.name}>
                  <div className="d-flex justify-content-between small mb-1">
                    <span className="fw-semibold">
                      {c.name} ({c.count} SP)
                    </span>
                    <span className="text-secondary">
                      👁 {c.views} • ↗ {c.clicks}
                    </span>
                  </div>
                  <div className="progress" style={{ height: 7 }}>
                    <div
                      className="progress-bar bg-primary"
                      style={{ width: `${Math.round((c.views / maxAdminCatViews) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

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
          <li className="nav-item">
            <button
              type="button"
              className={`nav-link ${
                activeTab === 'partners'
                  ? 'active'
                  : 'bg-body-tertiary text-body border border-secondary-subtle'
              }`}
              onClick={() => {
                setLoadingPartners(true);
                setActiveTab('partners');
              }}
            >
              Đối tác & Bản tin
            </button>
          </li>
        </ul>
      )}

      {activeTab === 'products' && (
        <div className="row g-4">
          <div className="col-12 col-lg-4">
            <div className="card bg-body-tertiary border-secondary-subtle">
              <div className="card-header fw-semibold">
                {editingId ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}
              </div>
              <div className="card-body">
                <form onSubmit={handleSubmitProduct}>
                  <div className="mb-2">
                    <label className="form-label small">Tên sản phẩm *</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={productName}
                      onChange={(e) => setProductName(e.target.value)}
                      placeholder="Nhập tên sản phẩm..."
                      required
                    />
                  </div>
                  <div className="row g-2 mb-2">
                    <div className="col-6">
                      <label className="form-label small">Danh mục</label>
                      <select
                        className="form-select form-select-sm"
                        value={productCategory}
                        onChange={(e) => setProductCategory(e.target.value)}
                      >
                        {PRODUCT_CATEGORIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-6">
                      <label className="form-label small">Thương hiệu</label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        value={productBrand}
                        onChange={(e) => setProductBrand(e.target.value)}
                        placeholder="VD: NovaTech"
                      />
                    </div>
                  </div>
                  <div className="mb-2">
                    <label className="form-label small">Giá tham khảo (VNĐ)</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control form-control-sm"
                      value={productPrice}
                      onChange={(e) => setProductPrice(e.target.value)}
                      placeholder="VD: 15990000"
                    />
                  </div>
                  <div className="mb-2 d-flex justify-content-between align-items-center">
                    <label className="form-label small mb-0">Mô tả tổng quan</label>
                    <button
                      type="button"
                      className="btn btn-outline-primary btn-sm py-0 px-2"
                      onClick={handleAiGenerateContent}
                      disabled={generatingAi}
                    >
                      {generatingAi ? 'Đang sinh...' : '✨ AI Gợi ý mô tả & thông số'}
                    </button>
                  </div>
                  <div className="mb-2">
                    <textarea
                      className="form-control form-control-sm"
                      rows={2}
                      value={productDesc}
                      onChange={(e) => setProductDesc(e.target.value)}
                      placeholder="Nhập mô tả..."
                    />
                  </div>
                  <div className="mb-2">
                    <label className="form-label small">Thông số kỹ thuật (mỗi dòng Tên: Giá trị)</label>
                    <textarea
                      className="form-control form-control-sm"
                      rows={3}
                      value={productSpecs}
                      onChange={(e) => setProductSpecs(e.target.value)}
                      placeholder={'Màn hình: 14 inch OLED\nPin: 16 giờ'}
                    />
                  </div>
                  <div className="mb-2">
                    <label className="form-label small">Link mua / Đối tác (Affiliate)</label>
                    <input
                      type="url"
                      className="form-control form-control-sm"
                      value={productBuyUrl}
                      onChange={(e) => setProductBuyUrl(e.target.value)}
                      placeholder="https://..."
                    />
                  </div>
                  <div className="form-check mb-2">
                    <input
                      id="admin-sponsored"
                      type="checkbox"
                      className="form-check-input"
                      checked={productSponsored}
                      onChange={(e) => setProductSponsored(e.target.checked)}
                    />
                    <label htmlFor="admin-sponsored" className="form-check-label small">
                      Gắn nhãn “Đối tác / Tài trợ”
                    </label>
                  </div>
                  <div className="mb-3">
                    <label className="form-label small">Hình ảnh</label>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="form-control form-control-sm"
                      onChange={handleImageFileChange}
                    />
                    {imagePreview && (
                      <div className="mt-2">
                        <img
                          src={imagePreview}
                          alt="Xem trước"
                          className="rounded border border-secondary-subtle object-fit-cover"
                          style={{ width: 72, height: 72 }}
                        />
                      </div>
                    )}
                  </div>
                  <div className="d-flex gap-2">
                    <button type="submit" className="btn btn-primary btn-sm flex-grow-1" disabled={savingProduct}>
                      {savingProduct ? 'Đang lưu...' : editingId ? 'Lưu thay đổi' : '+ Thêm sản phẩm'}
                    </button>
                    {editingId && (
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm"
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
                          <th style={{ width: 58 }}>Ảnh</th>
                          <th>Sản phẩm</th>
                          <th>Giá tham khảo</th>
                          <th className="text-center">Xem / Click</th>
                          <th className="text-end" style={{ width: allowDeleteProduct ? 175 : 120 }}>
                            Thao tác
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedProducts.map((p) => (
                          <tr key={p.id}>
                            <td>
                              <img
                                src={formatImageSrc(p.image) || defaultImg}
                                alt={p.name}
                                className="rounded object-fit-cover border border-secondary-subtle"
                                style={{ width: 46, height: 46 }}
                              />
                            </td>
                            <td>
                              <div className="fw-semibold">{p.name}</div>
                              <div className="small text-secondary">
                                {p.category}
                                {p.brand ? ` • ${p.brand}` : ''}
                                {p.sponsored ? ' • Đối tác' : ''}
                              </div>
                            </td>
                            <td className="small fw-semibold text-primary text-nowrap">
                              {formatPrice(p.price)}
                            </td>
                            <td className="small text-center text-nowrap text-secondary">
                              👁 {p.views} / ↗ {p.clicks}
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

      {activeTab === 'partners' && isUserAdmin && (
        <div className="row g-4">
          <div className="col-12 col-lg-8">
            <div className="card bg-body-tertiary border-secondary-subtle">
              <div className="card-header d-flex justify-content-between align-items-center">
                <span className="fw-semibold">Đề xuất hợp tác & Tài trợ ({inquiries.length})</span>
                <button className="btn btn-outline-secondary btn-sm" onClick={fetchPartners}>
                  Làm mới
                </button>
              </div>
              {loadingPartners ? (
                <div className="p-4 text-center text-secondary">Đang tải...</div>
              ) : inquiries.length === 0 ? (
                <div className="p-4 text-center text-secondary">Chưa có đề xuất hợp tác nào.</div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0 small">
                    <thead>
                      <tr>
                        <th>Đối tác</th>
                        <th>Hình thức & Nội dung</th>
                        <th>Trạng thái</th>
                        <th className="text-end">Xử lý</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inquiries.map((inq) => (
                        <tr key={inq.id}>
                          <td>
                            <div className="fw-semibold">{inq.name}</div>
                            <div className="text-secondary">{inq.organization || 'Cá nhân'}</div>
                            <div className="text-secondary">{inq.email}</div>
                          </td>
                          <td>
                            <span className="badge text-bg-info mb-1">{inq.type}</span>
                            <div>{inq.message}</div>
                            <div className="text-secondary mt-1">{formatDate(inq.createdAt)}</div>
                          </td>
                          <td>
                            <span
                              className={`badge ${
                                inq.status === 'Đã liên hệ' ? 'text-bg-success' : 'text-bg-warning'
                              }`}
                            >
                              {inq.status}
                            </span>
                          </td>
                          <td className="text-end">
                            <button
                              type="button"
                              className="btn btn-outline-primary btn-sm text-nowrap"
                              onClick={() => handleToggleInquiryStatus(inq)}
                            >
                              {inq.status === 'Đã liên hệ' ? 'Đánh dấu Mới' : 'Đã liên hệ'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <div className="col-12 col-lg-4">
            <div className="card bg-body-tertiary border-secondary-subtle">
              <div className="card-header fw-semibold">
                Đăng ký nhận bản tin ({subscribers.length})
              </div>
              {loadingPartners ? (
                <div className="p-4 text-center text-secondary">Đang tải...</div>
              ) : subscribers.length === 0 ? (
                <div className="p-4 text-center text-secondary small">Chưa có email đăng ký.</div>
              ) : (
                <ul className="list-group list-group-flush">
                  {subscribers.map((sub) => (
                    <li
                      key={sub.id}
                      className="list-group-item bg-transparent d-flex justify-content-between align-items-center small"
                    >
                      <span className="text-truncate">{sub.email}</span>
                      <span className="text-secondary text-nowrap ms-2">
                        {formatDate(sub.createdAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

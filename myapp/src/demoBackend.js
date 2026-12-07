import { ROLES, getRoleLabel } from './utils/roles';

const PRODUCTS_KEY = 'cnweb_demo_products_v2';
const USERS_KEY = 'cnweb_demo_users_v2';
const REVIEWS_KEY = 'cnweb_demo_reviews_v2';
const INQUIRIES_KEY = 'cnweb_demo_inquiries_v2';
const SUBSCRIBERS_KEY = 'cnweb_demo_subscribers_v2';

function createProductSvg(title, subtitle, tag, color1, color2) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${color1}"/>
        <stop offset="100%" stop-color="${color2}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="600" fill="url(#g)"/>
    <circle cx="670" cy="110" r="145" fill="rgba(255,255,255,0.09)"/>
    <circle cx="120" cy="510" r="175" fill="rgba(255,255,255,0.06)"/>
    <rect x="65" y="65" width="670" height="470" rx="28" fill="rgba(15,23,42,0.24)" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
    <rect x="300" y="165" width="200" height="38" rx="19" fill="rgba(255,255,255,0.16)"/>
    <text x="400" y="190" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="16" font-weight="600">${tag}</text>
    <text x="400" y="290" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="40" font-weight="700">${title}</text>
    <text x="400" y="345" text-anchor="middle" fill="rgba(255,255,255,0.88)" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="21">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const DEFAULT_PRODUCTS = [
  {
    id: '1',
    name: 'Laptop UltraBook Pro 14',
    image: createProductSvg('UltraBook Pro 14', 'OLED 2.8K 120Hz • Pin 16 giờ', 'LAPTOP', '#1d4ed8', '#0f172a'),
    description:
      'Thiết kế vỏ nhôm nguyên khối siêu nhẹ 1.2kg, trang bị vi xử lý thế hệ mới, RAM 16GB LPDDR5X, SSD NVMe 512GB và màn hình OLED 120Hz sắc nét.\nPhù hợp cho lập trình, thiết kế đồ họa nhẹ và làm việc di động cả ngày.',
    category: 'Laptop',
    brand: 'NovaTech',
    price: 26990000,
    specs:
      'Màn hình: 14 inch OLED 2.8K, 120Hz, 100% DCI-P3\nVi xử lý: Intel Core Ultra 7\nRAM / SSD: 16GB LPDDR5X / 512GB NVMe\nTrọng lượng: 1.2 kg\nThời lượng pin: 16 giờ (sạc nhanh USB-C 65W)',
    buyUrl: 'https://www.google.com/search?q=Laptop+UltraBook+Pro+14',
    sponsored: true,
    views: 428,
    clicks: 64,
    createdAt: '2026-12-06T10:30:00.000Z',
  },
  {
    id: '2',
    name: 'Tai nghe Chống Ồn Studio ANC',
    image: createProductSvg('Studio ANC', 'Chống ồn -45dB • Bluetooth 5.4', 'ÂM THANH', '#7c3aed', '#1e1b4b'),
    description:
      'Công nghệ chống ồn chủ động thích ứng giảm tới 45dB tạp âm môi trường, driver 40mm Hi-Res mang lại dải âm cân bằng và chi tiết.\nThời lượng pin lên đến 40 giờ, hỗ trợ sạc nhanh 10 phút nghe nhạc 5 giờ.',
    category: 'Âm thanh',
    brand: 'SoundCore',
    price: 3490000,
    specs:
      'Chống ồn: ANC thích ứng -45dB\nDriver: 40mm Hi-Res Audio\nKết nối: Bluetooth 5.4 + Jack 3.5mm\nThời lượng pin: 40 giờ (bật ANC)\nTrọng lượng: 248g',
    buyUrl: 'https://www.google.com/search?q=Tai+nghe+Chong+On+Studio+ANC',
    sponsored: false,
    views: 315,
    clicks: 41,
    createdAt: '2026-12-05T14:15:00.000Z',
  },
  {
    id: '3',
    name: 'Bàn phím Cơ Không Dây K75',
    image: createProductSvg('Mechanical K75', 'Layout 75% • Hot-swap • 3 Chế độ', 'PHỤ KIỆN', '#0f766e', '#042f2e'),
    description:
      'Bàn phím cơ gasket-mount gõ êm, hỗ trợ kết nối 3 chế độ (Bluetooth 5.1, 2.4GHz, USB-C), keycap PBT Double-shot bền màu và đèn nền RGB tùy chỉnh.',
    category: 'Phụ kiện',
    brand: 'KeyPro',
    price: 1890000,
    specs:
      'Layout: 75% (82 phím + núm xoay âm lượng)\nKết nối: 3 chế độ (Bluetooth / 2.4GHz / USB-C)\nSwitch: Linear Hot-swap 5 pin\nKeycap: PBT Double-shot\nPin: 4000mAh',
    buyUrl: 'https://www.google.com/search?q=Ban+phim+co+khong+day+K75',
    sponsored: false,
    views: 289,
    clicks: 33,
    createdAt: '2026-12-04T09:00:00.000Z',
  },
  {
    id: '4',
    name: 'Màn hình Đồ Họa 27" 4K IPS',
    image: createProductSvg('4K IPS 27"', '99% sRGB • USB-C 90W', 'MÀN HÌNH', '#0369a1', '#082f49'),
    description:
      'Độ phân giải 3840x2160 sắc nét, độ phủ màu 99% sRGB và 95% DCI-P3, chuẩn màu Delta E < 2.\nTích hợp cổng USB-C truyền hình ảnh và sạc laptop 90W chỉ với một sợi cáp duy nhất.',
    category: 'Màn hình',
    brand: 'VisionPro',
    price: 9490000,
    specs:
      'Kích thước: 27 inch tấm nền IPS\nĐộ phân giải: 4K UHD (3840 x 2160)\nĐộ phủ màu: 99% sRGB, 95% DCI-P3, Delta E < 2\nCổng kết nối: USB-C 90W, HDMI 2.1, DisplayPort\nChân đế: Công thái học xoay dọc 90°',
    buyUrl: 'https://www.google.com/search?q=Man+hinh+Do+Hoa+27+4K+IPS',
    sponsored: true,
    views: 264,
    clicks: 29,
    createdAt: '2026-12-03T16:45:00.000Z',
  },
  {
    id: '5',
    name: 'Chuột Công Thái Học Ergo Air',
    image: createProductSvg('Ergo Air', 'Siêu nhẹ 62g • 26000 DPI', 'PHỤ KIỆN', '#b45309', '#451a03'),
    description:
      'Thiết kế ôm tay chống mỏi cổ tay khi sử dụng lâu dài, con lăn cuộn siêu tốc bằng hợp kim và pin dùng liên tục tới 70 ngày.',
    category: 'Phụ kiện',
    brand: 'ErgoLab',
    price: 1290000,
    specs:
      'Cảm biến: Quang học 26.000 DPI\nTrọng lượng: 62g\nKết nối: 2.4GHz + Bluetooth (3 thiết bị)\nPin: 70 ngày (sạc USB-C)\nNút bấm: Silent switch 80 triệu lần nhấn',
    buyUrl: 'https://www.google.com/search?q=Chuot+cong+thai+hoc+Ergo+Air',
    sponsored: false,
    views: 198,
    clicks: 18,
    createdAt: '2026-12-02T11:20:00.000Z',
  },
  {
    id: '6',
    name: 'Đồng hồ Thông Minh FitWatch S3',
    image: createProductSvg('FitWatch S3', 'GPS Độc lập • Chống nước 5ATM', 'THIẾT BỊ ĐEO', '#be123c', '#4c0519'),
    description:
      'Màn hình AMOLED sáng rõ ngoài trời, theo dõi nhịp tim, SpO2, giấc ngủ và hơn 100 chế độ tập luyện thể thao với thời lượng pin 14 ngày.',
    category: 'Thiết bị đeo',
    brand: 'FitPulse',
    price: 4290000,
    specs:
      'Màn hình: 1.43 inch AMOLED Always-On\nĐịnh vị: GPS băng tần kép độc lập\nKháng nước: 5ATM (bơi lội)\nCảm biến: Nhịp tim, SpO2, Giấc ngủ, Stress\nPin: 14 ngày sử dụng tiêu chuẩn',
    buyUrl: 'https://www.google.com/search?q=Dong+ho+thong+minh+FitWatch+S3',
    sponsored: false,
    views: 241,
    clicks: 25,
    createdAt: '2026-12-01T08:10:00.000Z',
  },
];

const DEFAULT_REVIEWS = [
  {
    id: '1',
    productId: '1',
    authorName: 'Minh Quân',
    rating: 5,
    comment: 'Màn hình OLED cực đẹp, máy rất nhẹ mang đi học và làm việc cả ngày không cần mang sạc.',
    createdAt: '2026-12-06T12:00:00.000Z',
  },
  {
    id: '2',
    productId: '1',
    authorName: 'Lan Anh',
    rating: 4,
    comment: 'Hiệu năng mượt, build chắc chắn. Giá hơi cao một chút nhưng xứng đáng với chất lượng.',
    createdAt: '2026-12-06T15:20:00.000Z',
  },
  {
    id: '3',
    productId: '2',
    authorName: 'Hoàng Nam',
    rating: 5,
    comment: 'Chống ồn rất ấn tượng khi ngồi quán cà phê, đeo 3 tiếng không bị đau tai.',
    createdAt: '2026-12-05T19:10:00.000Z',
  },
  {
    id: '4',
    productId: '4',
    authorName: 'Thu Hà',
    rating: 5,
    comment: 'Cắm 1 sợi dây USB-C vừa xuất hình 4K vừa sạc MacBook cực gọn gàng!',
    createdAt: '2026-12-04T11:45:00.000Z',
  },
];

const DEFAULT_INQUIRIES = [
  {
    id: '1',
    name: 'Nguyễn Minh Tuấn',
    email: 'tuan.partner@novatech.vn',
    organization: 'NovaTech Việt Nam',
    type: 'Tài trợ sản phẩm nổi bật',
    message: 'Chúng tôi muốn hợp tác giới thiệu dòng UltraBook Pro 14 và gửi máy mẫu cho đội ngũ đánh giá.',
    status: 'Đã liên hệ',
    createdAt: '2026-12-05T09:30:00.000Z',
  },
  {
    id: '2',
    name: 'Trần Ngọc Diệp',
    email: 'diep@soundcore-vn.com',
    organization: 'SoundCore Audio',
    type: 'Gửi sản phẩm đánh giá độc lập',
    message: 'Đề xuất gửi 2 mẫu tai nghe chống ồn mới ra mắt để đăng bài giới thiệu chi tiết trên trang.',
    status: 'Mới',
    createdAt: '2026-12-06T16:00:00.000Z',
  },
];

const DEFAULT_SUBSCRIBERS = [
  { id: '1', email: 'docgia01@gmail.com', createdAt: '2026-12-04T08:00:00.000Z' },
  { id: '2', email: 'techlover@outlook.com', createdAt: '2026-12-06T14:20:00.000Z' },
];

const DEFAULT_USERS = [
  { id: 1, name: 'Admin Demo', email: 'admin@demo.vn', password: '123456', rank: ROLES.ADMIN },
  { id: 2, name: 'Cộng tác viên Demo', email: 'ctv@demo.vn', password: '123456', rank: ROLES.COLLABORATOR },
  { id: 3, name: 'Người dùng Demo', email: 'user@demo.vn', password: '123456', rank: ROLES.USER },
];

function loadList(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Khôi phục dữ liệu mặc định nếu localStorage lỗi
  }
  localStorage.setItem(key, JSON.stringify(fallback));
  return JSON.parse(JSON.stringify(fallback));
}

function saveList(key, list) {
  localStorage.setItem(key, JSON.stringify(list));
}

function enrichProduct(p, reviews) {
  if (!p) return null;
  const matched = reviews.filter((r) => String(r.productId) === String(p.id));
  const reviewCount = matched.length;
  const avgRating = reviewCount
    ? Math.round((matched.reduce((s, r) => s + Number(r.rating || 0), 0) / reviewCount) * 10) / 10
    : 0;
  return {
    ...p,
    category: p.category || 'Khác',
    brand: p.brand || '',
    price: Number(p.price || 0),
    specs: p.specs || '',
    buyUrl: p.buyUrl || '',
    sponsored: Boolean(p.sponsored),
    views: Number(p.views || 0),
    clicks: Number(p.clicks || 0),
    avgRating,
    reviewCount,
  };
}

function formatUser(u) {
  if (!u) return null;
  const rank = Number(u.rank ?? 0);
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    password: null,
    rank,
    roleName: getRoleLabel(rank),
  };
}

function getCurrentUser(users) {
  const token = localStorage.getItem('token') || '';
  if (!token.startsWith('demo-token-')) return null;
  const id = Number(token.replace('demo-token-', ''));
  return users.find((u) => u.id === id) || null;
}

function requireAuth(users) {
  const user = getCurrentUser(users);
  if (!user) throw new Error('Bạn cần đăng nhập để thực hiện chức năng này');
  return user;
}

function requireMinRank(users, minRank, action = 'thực hiện chức năng này') {
  const user = requireAuth(users);
  if (Number(user.rank) < minRank) {
    throw new Error(
      `Bạn không có quyền ${action}. Yêu cầu vai trò tối thiểu: ${getRoleLabel(minRank)}.`
    );
  }
  return user;
}

export async function callDemoGraphQL(query, variables = {}) {
  const q = String(query || '').trim();
  const isMutation = /^\s*mutation\b/i.test(q);
  const users = loadList(USERS_KEY, DEFAULT_USERS);
  const products = loadList(PRODUCTS_KEY, DEFAULT_PRODUCTS);
  const reviews = loadList(REVIEWS_KEY, DEFAULT_REVIEWS);
  const inquiries = loadList(INQUIRIES_KEY, DEFAULT_INQUIRIES);
  const subscribers = loadList(SUBSCRIBERS_KEY, DEFAULT_SUBSCRIBERS);

  if (isMutation) {
    if (/\bsignup\s*\(/.test(q)) {
      const name = String(variables.name || '').trim();
      const email = String(variables.email || '').trim();
      const password = String(variables.password || '');
      if (!name || !email || !password) {
        throw new Error('Vui lòng điền đầy đủ tên, email và mật khẩu');
      }
      const exists = users.some(
        (u) => u.name.toLowerCase() === name.toLowerCase() || u.email.toLowerCase() === email.toLowerCase()
      );
      if (exists) throw new Error('Tên hoặc Email đã bị sử dụng rồi');
      const nextId = users.reduce((max, u) => Math.max(max, Number(u.id) || 0), 0) + 1;
      users.push({ id: nextId, name, email, password, rank: ROLES.USER });
      saveList(USERS_KEY, users);
      return { signup: 'Đăng ký thành công!' };
    }

    if (/\bsignin\s*\(/.test(q)) {
      const tt = String(variables.tt || '').trim();
      const password = String(variables.password || '');
      const found = users.find((u) => (u.name === tt || u.email === tt) && u.password === password);
      if (!found) throw new Error('Sai thông tin đăng nhập');
      return { signin: `demo-token-${found.id}` };
    }

    if (/\bsignout\b/.test(q)) return { signout: true };

    if (/\bbootstrapAdmin\b/.test(q)) {
      const currentUser = requireAuth(users);
      const hasAdmin = users.some((u) => Number(u.rank) === ROLES.ADMIN);
      if (hasAdmin && Number(currentUser.rank) < ROLES.ADMIN) {
        throw new Error('Hệ thống đã có Admin. Vui lòng liên hệ Admin để được cấp quyền!');
      }
      currentUser.rank = ROLES.ADMIN;
      saveList(USERS_KEY, users);
      return { bootstrapAdmin: formatUser(currentUser) };
    }

    if (/\bsetUserRank\s*\(/.test(q)) {
      const currentUser = requireMinRank(users, ROLES.ADMIN, 'phân quyền người dùng');
      const rank = Number(variables.rank);
      if (![ROLES.USER, ROLES.COLLABORATOR, ROLES.ADMIN].includes(rank)) {
        throw new Error('Cấp độ phân quyền không hợp lệ (chỉ chấp nhận 0, 1, 2)');
      }
      const identify = variables.identify || {};
      const target = users.find(
        (u) =>
          (identify.name && u.name === identify.name) ||
          (identify.email && u.email === identify.email)
      );
      if (!target) throw new Error('Không tìm thấy người dùng');
      if (target.id === currentUser.id && rank < ROLES.ADMIN) {
        throw new Error('Bạn không thể tự hạ quyền Admin của chính mình');
      }
      target.rank = rank;
      saveList(USERS_KEY, users);
      return { setUserRank: true };
    }

    if (/\bdeleteUser\s*\(/.test(q)) {
      const currentUser = requireMinRank(users, ROLES.ADMIN, 'xóa người dùng');
      const targetId = Number(variables.id);
      if (targetId === currentUser.id) {
        throw new Error('Bạn không thể tự xóa tài khoản của chính mình');
      }
      const nextUsers = users.filter((u) => u.id !== targetId);
      saveList(USERS_KEY, nextUsers);
      return { deleteUser: nextUsers.length < users.length };
    }

    if (/\baddProduct\s*\(/.test(q)) {
      requireMinRank(users, ROLES.COLLABORATOR, 'thêm sản phẩm');
      const name = String(variables.name || '').trim();
      if (!name) throw new Error('Tên sản phẩm không được để trống');
      const nextId = String(products.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0) + 1);
      const newProduct = {
        id: nextId,
        name,
        image: variables.image || '',
        description: variables.description || '',
        category: String(variables.category || 'Khác').trim(),
        brand: String(variables.brand || '').trim(),
        price: Math.max(0, Number(variables.price || 0)),
        specs: String(variables.specs || '').trim(),
        buyUrl: String(variables.buyUrl || '').trim(),
        sponsored: Boolean(variables.sponsored),
        views: 0,
        clicks: 0,
        createdAt: new Date().toISOString(),
      };
      products.unshift(newProduct);
      saveList(PRODUCTS_KEY, products);
      return { addProduct: enrichProduct(newProduct, reviews) };
    }

    if (/\beditProduct\s*\(/.test(q)) {
      requireMinRank(users, ROLES.COLLABORATOR, 'chỉnh sửa sản phẩm');
      const name = String(variables.name || '').trim();
      if (!name) throw new Error('Tên sản phẩm không được để trống');
      const target = products.find((p) => String(p.id) === String(variables.id));
      if (!target) throw new Error('Không tìm thấy sản phẩm');
      target.name = name;
      target.description = variables.description || '';
      if (variables.image !== undefined && variables.image !== null) target.image = variables.image;
      if (variables.category !== undefined && variables.category !== null) target.category = String(variables.category).trim();
      if (variables.brand !== undefined && variables.brand !== null) target.brand = String(variables.brand).trim();
      if (variables.price !== undefined && variables.price !== null) target.price = Math.max(0, Number(variables.price));
      if (variables.specs !== undefined && variables.specs !== null) target.specs = String(variables.specs).trim();
      if (variables.buyUrl !== undefined && variables.buyUrl !== null) target.buyUrl = String(variables.buyUrl).trim();
      if (variables.sponsored !== undefined && variables.sponsored !== null) target.sponsored = Boolean(variables.sponsored);
      saveList(PRODUCTS_KEY, products);
      return { editProduct: enrichProduct(target, reviews) };
    }

    if (/\bdelProduct\s*\(/.test(q)) {
      requireMinRank(users, ROLES.ADMIN, 'xóa sản phẩm');
      const nextProducts = products.filter((p) => String(p.id) !== String(variables.id));
      const nextReviews = reviews.filter((r) => String(r.productId) !== String(variables.id));
      saveList(PRODUCTS_KEY, nextProducts);
      saveList(REVIEWS_KEY, nextReviews);
      return { delProduct: nextProducts.length < products.length };
    }

    if (/\brecordProductView\s*\(/.test(q)) {
      const target = products.find((p) => String(p.id) === String(variables.id));
      if (!target) return { recordProductView: 0 };
      target.views = Number(target.views || 0) + 1;
      saveList(PRODUCTS_KEY, products);
      return { recordProductView: target.views };
    }

    if (/\brecordPartnerClick\s*\(/.test(q)) {
      const target = products.find((p) => String(p.id) === String(variables.id));
      if (!target) return { recordPartnerClick: 0 };
      target.clicks = Number(target.clicks || 0) + 1;
      saveList(PRODUCTS_KEY, products);
      return { recordPartnerClick: target.clicks };
    }

    if (/\baddReview\s*\(/.test(q)) {
      const currentUser = getCurrentUser(users);
      const authorName = String(currentUser?.name || variables.authorName || '').trim();
      const comment = String(variables.comment || '').trim();
      const rating = Math.min(5, Math.max(1, Math.round(Number(variables.rating) || 5)));
      if (!authorName) throw new Error('Vui lòng nhập tên của bạn');
      if (!comment) throw new Error('Vui lòng nhập nội dung đánh giá');
      const nextId = String(reviews.reduce((max, r) => Math.max(max, Number(r.id) || 0), 0) + 1);
      const item = {
        id: nextId,
        productId: String(variables.productId),
        authorName,
        rating,
        comment,
        createdAt: new Date().toISOString(),
      };
      reviews.unshift(item);
      saveList(REVIEWS_KEY, reviews);
      return { addReview: item };
    }

    if (/\bdelReview\s*\(/.test(q)) {
      requireMinRank(users, ROLES.ADMIN, 'xóa đánh giá');
      const next = reviews.filter((r) => String(r.id) !== String(variables.id));
      saveList(REVIEWS_KEY, next);
      return { delReview: next.length < reviews.length };
    }

    if (/\bsubmitInquiry\s*\(/.test(q)) {
      const name = String(variables.name || '').trim();
      const email = String(variables.email || '').trim();
      const message = String(variables.message || '').trim();
      if (!name || !email || !message) {
        throw new Error('Vui lòng điền đầy đủ họ tên, email và nội dung liên hệ');
      }
      const nextId = String(inquiries.reduce((max, i) => Math.max(max, Number(i.id) || 0), 0) + 1);
      const item = {
        id: nextId,
        name,
        email,
        organization: String(variables.organization || '').trim(),
        type: String(variables.type || 'Tài trợ sản phẩm nổi bật').trim(),
        message,
        status: 'Mới',
        createdAt: new Date().toISOString(),
      };
      inquiries.unshift(item);
      saveList(INQUIRIES_KEY, inquiries);
      return { submitInquiry: item };
    }

    if (/\bupdateInquiryStatus\s*\(/.test(q)) {
      requireMinRank(users, ROLES.ADMIN, 'cập nhật trạng thái liên hệ');
      const target = inquiries.find((i) => String(i.id) === String(variables.id));
      if (!target) return { updateInquiryStatus: false };
      target.status = String(variables.status || 'Đã liên hệ');
      saveList(INQUIRIES_KEY, inquiries);
      return { updateInquiryStatus: true };
    }

    if (/\bsubscribeNewsletter\s*\(/.test(q)) {
      const email = String(variables.email || '').trim().toLowerCase();
      if (!email || !email.includes('@')) {
        throw new Error('Vui lòng nhập địa chỉ email hợp lệ');
      }
      if (subscribers.some((s) => s.email.toLowerCase() === email)) {
        return { subscribeNewsletter: 'Email này đã đăng ký nhận bản tin trước đó!' };
      }
      const nextId = String(subscribers.reduce((max, s) => Math.max(max, Number(s.id) || 0), 0) + 1);
      subscribers.unshift({ id: nextId, email, createdAt: new Date().toISOString() });
      saveList(SUBSCRIBERS_KEY, subscribers);
      return { subscribeNewsletter: 'Đăng ký nhận bản tin sản phẩm mới thành công!' };
    }

    throw new Error('Thao tác chưa được hỗ trợ ở chế độ Demo');
  }

  const result = {};

  if (/\bme\s*\{/.test(q)) {
    result.me = formatUser(getCurrentUser(users));
  }

  if (/\bproduct\s*\(/.test(q)) {
    const found = products.find((p) => String(p.id) === String(variables.id)) || null;
    result.product = enrichProduct(found, reviews);
  }

  if (/\bproducts\s*\{/.test(q)) {
    result.products = [...products]
      .sort((a, b) => {
        const diff = new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        return diff !== 0 ? diff : Number(b.id) - Number(a.id);
      })
      .map((p) => enrichProduct(p, reviews));
  }

  if (/\breviews\s*\(/.test(q)) {
    result.reviews = reviews
      .filter((r) => String(r.productId) === String(variables.productId))
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }

  if (/\busers\s*\{/.test(q)) {
    requireMinRank(users, ROLES.ADMIN, 'xem danh sách người dùng');
    result.users = [...users]
      .sort((a, b) => Number(b.rank) - Number(a.rank) || Number(a.id) - Number(b.id))
      .map(formatUser);
  }

  if (/\binquiries\s*\{/.test(q)) {
    requireMinRank(users, ROLES.ADMIN, 'xem danh sách liên hệ đối tác');
    result.inquiries = [...inquiries].sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );
  }

  if (/\bsubscribers\s*\{/.test(q)) {
    requireMinRank(users, ROLES.ADMIN, 'xem danh sách đăng ký bản tin');
    result.subscribers = [...subscribers].sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );
  }

  if (/\bsiteStats\s*\{/.test(q)) {
    const totalReviews = reviews.length;
    const avgRating = totalReviews
      ? Math.round((reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / totalReviews) * 10) / 10
      : 0;
    result.siteStats = {
      totalProducts: products.length,
      totalViews: products.reduce((s, p) => s + Number(p.views || 0), 0),
      totalPartnerClicks: products.reduce((s, p) => s + Number(p.clicks || 0), 0),
      totalReviews,
      totalInquiries: inquiries.length,
      totalSubscribers: subscribers.length,
      avgRating,
    };
  }

  return result;
}

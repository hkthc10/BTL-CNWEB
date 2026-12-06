import { ROLES, getRoleLabel } from './utils/roles';

const PRODUCTS_KEY = 'cnweb_demo_products_v1';
const USERS_KEY = 'cnweb_demo_users_v1';

function createProductSvg(title, subtitle, color1, color2) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${color1}"/>
        <stop offset="100%" stop-color="${color2}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="600" fill="url(#g)"/>
    <circle cx="670" cy="110" r="140" fill="rgba(255,255,255,0.08)"/>
    <circle cx="120" cy="510" r="170" fill="rgba(255,255,255,0.06)"/>
    <rect x="70" y="70" width="660" height="460" rx="28" fill="rgba(15,23,42,0.22)" stroke="rgba(255,255,255,0.2)" stroke-width="2"/>
    <text x="400" y="280" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="40" font-weight="700">${title}</text>
    <text x="400" y="335" text-anchor="middle" fill="rgba(255,255,255,0.86)" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="22">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const DEFAULT_PRODUCTS = [
  {
    id: '1',
    name: 'Laptop UltraBook Pro 14',
    image: createProductSvg('UltraBook Pro 14', 'Màn hình OLED 2.8K • Pin 16 giờ', '#1d4ed8', '#0f172a'),
    description:
      'Thiết kế vỏ nhôm nguyên khối siêu nhẹ 1.2kg, trang bị vi xử lý thế hệ mới, RAM 16GB, SSD NVMe 512GB và màn hình OLED 120Hz sắc nét.\nPhù hợp cho lập trình, thiết kế đồ họa nhẹ và làm việc di động cả ngày.',
    createdAt: '2026-12-06T10:30:00.000Z',
  },
  {
    id: '2',
    name: 'Tai nghe Chống Ồn Studio ANC',
    image: createProductSvg('Studio ANC', 'Chống ồn chủ động • Bluetooth 5.4', '#7c3aed', '#1e1b4b'),
    description:
      'Công nghệ chống ồn chủ động thích ứng giảm tới 45dB tạp âm môi trường, driver 40mm mang lại dải âm cân bằng và chi tiết.\nThời lượng pin lên đến 40 giờ, hỗ trợ sạc nhanh 10 phút nghe nhạc 5 giờ.',
    createdAt: '2026-12-05T14:15:00.000Z',
  },
  {
    id: '3',
    name: 'Bàn phím Cơ Không Dây K75',
    image: createProductSvg('Mechanical K75', 'Layout 75% • Hot-swap • 3 Chế độ', '#0f766e', '#042f2e'),
    description:
      'Bàn phím cơ gasket-mount gõ êm, hỗ trợ kết nối 3 chế độ (Bluetooth, 2.4GHz, USB-C), keycap PBT Double-shot bền màu và đèn nền RGB tùy chỉnh.',
    createdAt: '2026-12-04T09:00:00.000Z',
  },
  {
    id: '4',
    name: 'Màn hình Đồ Họa 27" 4K IPS',
    image: createProductSvg('4K IPS 27"', '99% sRGB • USB-C 90W', '#0369a1', '#082f49'),
    description:
      'Độ phân giải 3840x2160 sắc nét, độ phủ màu 99% sRGB và 95% DCI-P3, chuẩn màu Delta E < 2.\nTích hợp cổng USB-C truyền hình ảnh và sạc laptop 90W chỉ với một sợi cáp duy nhất.',
    createdAt: '2026-12-03T16:45:00.000Z',
  },
  {
    id: '5',
    name: 'Chuột Công Thái Học Ergo Air',
    image: createProductSvg('Ergo Air', 'Siêu nhẹ 62g • Cảm biến 26000 DPI', '#b45309', '#451a03'),
    description:
      'Thiết kế ôm tay chống mỏi cổ tay khi sử dụng lâu dài, con lăn cuộn siêu tốc bằng hợp kim và pin dùng liên tục tới 70 ngày.',
    createdAt: '2026-12-02T11:20:00.000Z',
  },
  {
    id: '6',
    name: 'Đồng hồ Thông Minh FitWatch S3',
    image: createProductSvg('FitWatch S3', 'GPS Độc lập • Chống nước 5ATM', '#be123c', '#4c0519'),
    description:
      'Màn hình AMOLED sáng rõ ngoài trời, theo dõi nhịp tim, SpO2, giấc ngủ và hơn 100 chế độ tập luyện thể thao với thời lượng pin 14 ngày.',
    createdAt: '2026-12-01T08:10:00.000Z',
  },
];

const DEFAULT_USERS = [
  {
    id: 1,
    name: 'Admin Demo',
    email: 'admin@demo.vn',
    password: '123456',
    rank: ROLES.ADMIN,
  },
  {
    id: 2,
    name: 'Cộng tác viên Demo',
    email: 'ctv@demo.vn',
    password: '123456',
    rank: ROLES.COLLABORATOR,
  },
  {
    id: 3,
    name: 'Người dùng Demo',
    email: 'user@demo.vn',
    password: '123456',
    rank: ROLES.USER,
  },
];

function loadList(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Khôi phục dữ liệu mặc định nếu localStorage bị lỗi
  }
  localStorage.setItem(key, JSON.stringify(fallback));
  return JSON.parse(JSON.stringify(fallback));
}

function saveList(key, list) {
  localStorage.setItem(key, JSON.stringify(list));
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
  if (!user) {
    throw new Error('Bạn cần đăng nhập để thực hiện chức năng này');
  }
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
      if (exists) {
        throw new Error('Tên hoặc Email đã bị sử dụng rồi');
      }
      const nextId = users.reduce((max, u) => Math.max(max, Number(u.id) || 0), 0) + 1;
      users.push({ id: nextId, name, email, password, rank: ROLES.USER });
      saveList(USERS_KEY, users);
      return { signup: 'Đăng ký thành công!' };
    }

    if (/\bsignin\s*\(/.test(q)) {
      const tt = String(variables.tt || '').trim();
      const password = String(variables.password || '');
      const found = users.find(
        (u) => (u.name === tt || u.email === tt) && u.password === password
      );
      if (!found) {
        throw new Error('Sai thông tin đăng nhập');
      }
      return { signin: `demo-token-${found.id}` };
    }

    if (/\bsignout\b/.test(q)) {
      return { signout: true };
    }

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
      if (!target) {
        throw new Error('Không tìm thấy người dùng');
      }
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
      if (!name) {
        throw new Error('Tên sản phẩm không được để trống');
      }
      const nextId = String(
        products.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0) + 1
      );
      const newProduct = {
        id: nextId,
        name,
        image: variables.image || '',
        description: variables.description || '',
        createdAt: new Date().toISOString(),
      };
      products.unshift(newProduct);
      saveList(PRODUCTS_KEY, products);
      return { addProduct: newProduct };
    }

    if (/\beditProduct\s*\(/.test(q)) {
      requireMinRank(users, ROLES.COLLABORATOR, 'chỉnh sửa sản phẩm');
      const name = String(variables.name || '').trim();
      if (!name) {
        throw new Error('Tên sản phẩm không được để trống');
      }
      const target = products.find((p) => String(p.id) === String(variables.id));
      if (!target) {
        throw new Error('Không tìm thấy sản phẩm');
      }
      target.name = name;
      target.description = variables.description || '';
      if (variables.image !== undefined && variables.image !== null) {
        target.image = variables.image;
      }
      saveList(PRODUCTS_KEY, products);
      return { editProduct: target };
    }

    if (/\bdelProduct\s*\(/.test(q)) {
      requireMinRank(users, ROLES.ADMIN, 'xóa sản phẩm');
      const nextProducts = products.filter((p) => String(p.id) !== String(variables.id));
      saveList(PRODUCTS_KEY, nextProducts);
      return { delProduct: nextProducts.length < products.length };
    }

    throw new Error('Thao tác chưa được hỗ trợ ở chế độ Demo');
  }

  // Queries (hỗ trợ nhiều root fields trong cùng một query như product + products)
  const result = {};

  if (/\bme\s*\{/.test(q)) {
    result.me = formatUser(getCurrentUser(users));
  }

  if (/\bproduct\s*\(/.test(q)) {
    const found = products.find((p) => String(p.id) === String(variables.id)) || null;
    result.product = found;
  }

  if (/\bproducts\s*\{/.test(q)) {
    result.products = [...products].sort((a, b) => {
      const diff = new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      return diff !== 0 ? diff : Number(b.id) - Number(a.id);
    });
  }

  if (/\busers\s*\{/.test(q)) {
    requireMinRank(users, ROLES.ADMIN, 'xem danh sách người dùng');
    result.users = [...users]
      .sort((a, b) => Number(b.rank) - Number(a.rank) || Number(a.id) - Number(b.id))
      .map(formatUser);
  }

  return result;
}

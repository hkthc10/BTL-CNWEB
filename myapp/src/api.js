const isLocalhost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

const DB_KEYS = {
  users: 'demo_db_users',
  products: 'demo_db_products',
  requests: 'demo_db_product_requests',
};

const DEFAULT_PRODUCTS = [
  { id: '1', name: 'Chuột không dây Pro', image: '', description: 'Chuột gaming nhẹ, pin lâu.', createdAt: '2026-12-15T08:00:00.000Z' },
  { id: '2', name: 'Bàn phím cơ RGB', image: '', description: 'Switch êm, đèn nền LED RGB.', createdAt: '2026-12-17T10:30:00.000Z' },
  { id: '3', name: 'Tai nghe Bluetooth', image: '', description: 'Chống ồn chủ động, âm thanh rõ nét.', createdAt: '2026-12-19T01:00:00.000Z' },
];

function loadDB(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  return fallback;
}

function saveDB(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

function runDemoGraphQL(query, variables = {}) {
  const users = loadDB(DB_KEYS.users, []);
  const products = loadDB(DB_KEYS.products, DEFAULT_PRODUCTS);
  const productRequests = loadDB(DB_KEYS.requests, []);

  if (query.includes('signup(')) {
    const { name, email, password } = variables;
    if (users.some((u) => u.email === email)) {
      throw new Error('Email đã bị sử dụng rồi');
    }
    users.push({ id: String(Date.now()), name, email, password, rank: 0 });
    saveDB(DB_KEYS.users, users);
    return { signup: '' };
  }

  if (query.includes('signin(')) {
    const { tt, password } = variables;
    const found = users.find((u) => (u.name === tt || u.email === tt) && u.password === password);
    if (!found) throw new Error('Sai thong tin');
    return { signin: `demo-token-${found.id}` };
  }

  if (query.includes('signout')) {
    return { signout: true };
  }

  if (query.includes('setUserRank(')) {
    const { identify, rank } = variables;
    const found = users.find(
      (u) => (identify?.name && u.name === identify.name) || (identify?.email && u.email === identify.email)
    );
    if (!found) return { setUserRank: false };
    found.rank = rank;
    saveDB(DB_KEYS.users, users);
    return { setUserRank: true };
  }

  if (query.includes('requestAddProduct(')) {
    const { name, image, description, requestedBy } = variables;
    const reqItem = { id: String(Date.now()), name, image, description, requestedBy };
    productRequests.push(reqItem);
    saveDB(DB_KEYS.requests, productRequests);
    return { requestAddProduct: reqItem };
  }

  if (query.includes('editProductRequest(')) {
    const { id, name, image, description } = variables;
    const reqItem = productRequests.find((r) => r.id === id);
    if (!reqItem) throw new Error('Không tìm thấy yêu cầu');
    reqItem.name = name;
    reqItem.image = image;
    reqItem.description = description;
    saveDB(DB_KEYS.requests, productRequests);
    return { editProductRequest: reqItem };
  }

  if (query.includes('approveProductRequest(')) {
    const { id } = variables;
    const idx = productRequests.findIndex((r) => r.id === id);
    if (idx === -1) throw new Error('Không tìm thấy yêu cầu');
    const [reqItem] = productRequests.splice(idx, 1);
    const item = {
      id: String(Date.now()),
      name: reqItem.name,
      image: reqItem.image,
      description: reqItem.description,
      createdAt: new Date().toISOString(),
    };
    products.push(item);
    saveDB(DB_KEYS.requests, productRequests);
    saveDB(DB_KEYS.products, products);
    return { approveProductRequest: item };
  }

  if (query.includes('rejectProductRequest(')) {
    const { id } = variables;
    const idx = productRequests.findIndex((r) => r.id === id);
    if (idx === -1) return { rejectProductRequest: false };
    productRequests.splice(idx, 1);
    saveDB(DB_KEYS.requests, productRequests);
    return { rejectProductRequest: true };
  }

  if (query.includes('addProduct(')) {
    const { name, image, description } = variables;
    const item = { id: String(Date.now()), name, image, description, createdAt: new Date().toISOString() };
    products.push(item);
    saveDB(DB_KEYS.products, products);
    return { addProduct: item };
  }

  if (query.includes('editProduct(')) {
    const { id, name, image, description } = variables;
    const item = products.find((p) => p.id === id);
    if (!item) throw new Error('Khong thay');
    item.name = name;
    item.image = image;
    item.description = description;
    saveDB(DB_KEYS.products, products);
    return { editProduct: item };
  }

  if (query.includes('delProduct(')) {
    const { id } = variables;
    const idx = products.findIndex((p) => p.id === id);
    if (idx === -1) return { delProduct: false };
    products.splice(idx, 1);
    saveDB(DB_KEYS.products, products);
    return { delProduct: true };
  }

  if (query.includes('productRequests')) {
    return { productRequests };
  }

  if (query.includes('product(')) {
    const { id } = variables;
    return { product: products.find((p) => p.id === id) || null };
  }

  if (query.includes('products')) {
    return { products };
  }

  if (query.includes('user(')) {
    const { name, email } = variables;
    const found = users.find((u) => (name && u.name === name) || (email && u.email === email));
    return { user: found || null };
  }

  if (query.includes('users')) {
    return { users };
  }

  throw new Error('Unsupported demo GraphQL query');
}

export async function callGraphQL(query, variables = {}) {
  if (!isLocalhost) {
    return runDemoGraphQL(query, variables);
  }

  const token = sessionStorage.getItem('token');

  const res = await fetch('http://localhost:4000/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: token ? `Bearer ${token}` : '',
    },
    body: JSON.stringify({ query, variables }),
  });

  const json = await res.json();
  if (json.errors) {
    throw new Error(json.errors[0].message);
  }
  return json.data;
}

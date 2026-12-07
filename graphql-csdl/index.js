import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { GraphQLError } from 'graphql';
import jwt from 'jsonwebtoken';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, '');
    if (key && process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

const SECRET = process.env.JWT_SECRET || 'bi_mat';
const PORT = Number(process.env.PORT || 4000);
const DB_FILE = process.env.DB_FILE
  ? path.resolve(__dirname, process.env.DB_FILE)
  : path.join(__dirname, 'database.db');

const blacklist = new Set();

export const ROLES = {
  USER: 0,
  COLLABORATOR: 1,
  ADMIN: 2,
};

const ROLE_NAMES = {
  [ROLES.USER]: 'Người dùng',
  [ROLES.COLLABORATOR]: 'Cộng tác viên',
  [ROLES.ADMIN]: 'Admin',
};

const getRoleName = (rank) => ROLE_NAMES[rank] || 'Người dùng';
const genToken = (user) => jwt.sign({ id: user.id }, SECRET);

const db = new DatabaseSync(DB_FILE);
db.exec(`
  CREATE TABLE IF NOT EXISTS NGUOI_DUNG (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    HoTen TEXT NOT NULL UNIQUE,
    Email TEXT NOT NULL UNIQUE,
    MatKhau TEXT NOT NULL,
    CapDo INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS SAN_PHAM (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    TenSP TEXT NOT NULL,
    HinhAnh BLOB,
    MoTa TEXT,
    NgayDang TEXT NOT NULL DEFAULT (datetime('now')),
    DanhMuc TEXT NOT NULL DEFAULT 'Khác',
    ThuongHieu TEXT DEFAULT '',
    GiaThamKhao INTEGER NOT NULL DEFAULT 0,
    ThongSo TEXT DEFAULT '',
    LinkDoiTac TEXT DEFAULT '',
    TaiTro INTEGER NOT NULL DEFAULT 0,
    LuotXem INTEGER NOT NULL DEFAULT 0,
    LuotClickDoiTac INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS DANH_GIA (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    SanPhamID INTEGER NOT NULL,
    NguoiDanhGia TEXT NOT NULL,
    SoSao INTEGER NOT NULL,
    NoiDung TEXT NOT NULL,
    NgayTao TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS LIEN_HE_DOI_TAC (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    HoTen TEXT NOT NULL,
    Email TEXT NOT NULL,
    ToChuc TEXT DEFAULT '',
    LoaiHopTac TEXT NOT NULL,
    NoiDung TEXT NOT NULL,
    TrangThai TEXT NOT NULL DEFAULT 'Mới',
    NgayTao TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS BAN_TIN (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    Email TEXT NOT NULL UNIQUE,
    NgayDangKy TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

// Đảm bảo tương thích ngược với file database.db cũ
const existingCols = new Set(
  db.prepare('PRAGMA table_info(SAN_PHAM)').all().map((c) => c.name)
);
const extraCols = [
  ['DanhMuc', "TEXT NOT NULL DEFAULT 'Khác'"],
  ['ThuongHieu', "TEXT DEFAULT ''"],
  ['GiaThamKhao', 'INTEGER NOT NULL DEFAULT 0'],
  ['ThongSo', "TEXT DEFAULT ''"],
  ['LinkDoiTac', "TEXT DEFAULT ''"],
  ['TaiTro', 'INTEGER NOT NULL DEFAULT 0'],
  ['LuotXem', 'INTEGER NOT NULL DEFAULT 0'],
  ['LuotClickDoiTac', 'INTEGER NOT NULL DEFAULT 0'],
];
for (const [col, def] of extraCols) {
  if (!existingCols.has(col)) {
    db.exec(`ALTER TABLE SAN_PHAM ADD COLUMN ${col} ${def}`);
  }
}

const toBuffer = (base64Str) => {
  if (!base64Str) return null;
  if (base64Str.startsWith('data:image/svg+xml')) return Buffer.from(base64Str, 'utf8');
  const cleaned = base64Str.includes(',') ? base64Str.split(',')[1] : base64Str;
  return Buffer.from(cleaned, 'base64');
};

const getReviewSummary = (productId) => {
  const row = db
    .prepare(
      'SELECT COUNT(*) AS count, COALESCE(AVG(SoSao), 0) AS avg FROM DANH_GIA WHERE SanPhamID = ?'
    )
    .get(Number(productId));
  return {
    reviewCount: Number(row?.count || 0),
    avgRating: row?.count ? Math.round(Number(row.avg) * 10) / 10 : 0,
  };
};

const formatProduct = (row) => {
  if (!row) return null;
  let imageStr = '';
  if (row.image) {
    const buf = Buffer.from(row.image);
    const utf8 = buf.toString('utf8');
    imageStr = utf8.startsWith('data:') ? utf8 : buf.toString('base64');
  }
  const { reviewCount, avgRating } = getReviewSummary(row.id);
  return {
    id: row.id,
    name: row.name,
    image: imageStr,
    description: row.description || '',
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
    category: row.category || 'Khác',
    brand: row.brand || '',
    price: Number(row.price || 0),
    specs: row.specs || '',
    buyUrl: row.buyUrl || '',
    sponsored: Boolean(row.sponsored),
    views: Number(row.views || 0),
    clicks: Number(row.clicks || 0),
    avgRating,
    reviewCount,
  };
};

const formatUser = (row) => {
  if (!row) return null;
  const rank = Number(row.rank ?? 0);
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    password: null,
    rank,
    roleName: getRoleName(rank),
  };
};

const PRODUCT_SELECT = `
  SELECT ID AS id, TenSP AS name, HinhAnh AS image, MoTa AS description, NgayDang AS createdAt,
         DanhMuc AS category, ThuongHieu AS brand, GiaThamKhao AS price, ThongSo AS specs,
         LinkDoiTac AS buyUrl, TaiTro AS sponsored, LuotXem AS views, LuotClickDoiTac AS clicks
  FROM SAN_PHAM
`;

const requireAuth = (ctx) => {
  if (!ctx.user) {
    throw new GraphQLError('Bạn cần đăng nhập để thực hiện chức năng này', {
      extensions: { code: 'UNAUTHENTICATED' },
    });
  }
  return ctx.user;
};

const requireMinRank = (ctx, minRank, action = 'thực hiện chức năng này') => {
  const user = requireAuth(ctx);
  if (user.rank < minRank) {
    throw new GraphQLError(
      `Bạn không có quyền ${action}. Yêu cầu vai trò tối thiểu: ${getRoleName(minRank)}.`,
      { extensions: { code: 'FORBIDDEN' } }
    );
  }
  return user;
};

const typeDefs = `#graphql
  input Identify @oneOf {
    name: String
    email: String
  }

  type User {
    id: Int!
    name: String!
    email: String!
    password: String
    rank: Int!
    roleName: String!
  }

  type Product {
    id: ID!
    name: String!
    image: String
    description: String
    createdAt: String
    category: String!
    brand: String!
    price: Int!
    specs: String!
    buyUrl: String!
    sponsored: Boolean!
    views: Int!
    clicks: Int!
    avgRating: Float!
    reviewCount: Int!
  }

  type Review {
    id: ID!
    productId: ID!
    authorName: String!
    rating: Int!
    comment: String!
    createdAt: String!
  }

  type Inquiry {
    id: ID!
    name: String!
    email: String!
    organization: String!
    type: String!
    message: String!
    status: String!
    createdAt: String!
  }

  type Subscriber {
    id: ID!
    email: String!
    createdAt: String!
  }

  type SiteStats {
    totalProducts: Int!
    totalViews: Int!
    totalPartnerClicks: Int!
    totalReviews: Int!
    totalInquiries: Int!
    totalSubscribers: Int!
    avgRating: Float!
  }

  type Query {
    me: User
    products: [Product!]!
    product(id: ID!): Product
    reviews(productId: ID!): [Review!]!
    allReviews: [Review!]!
    users: [User!]!
    user(name: String, email: String): User
    inquiries: [Inquiry!]!
    subscribers: [Subscriber!]!
    siteStats: SiteStats!
  }

  type Mutation {
    signup(name: String!, email: String!, password: String!): String!
    signin(tt: String!, password: String!): String!
    signout: Boolean!
    bootstrapAdmin: User!
    setUserRank(identify: Identify!, rank: Int!): Boolean!
    deleteUser(id: Int!): Boolean!
    addProduct(
      name: String!
      image: String
      description: String
      category: String
      brand: String
      price: Int
      specs: String
      buyUrl: String
      sponsored: Boolean
    ): Product!
    editProduct(
      id: ID!
      name: String!
      image: String
      description: String
      category: String
      brand: String
      price: Int
      specs: String
      buyUrl: String
      sponsored: Boolean
    ): Product!
    delProduct(id: ID!): Boolean!
    recordProductView(id: ID!): Int!
    recordPartnerClick(id: ID!): Int!
    addReview(productId: ID!, authorName: String, rating: Int!, comment: String!): Review!
    delReview(id: ID!): Boolean!
    submitInquiry(
      name: String!
      email: String!
      organization: String
      type: String!
      message: String!
    ): Inquiry!
    updateInquiryStatus(id: ID!, status: String!): Boolean!
    subscribeNewsletter(email: String!): String!
    clearAllUsers: Boolean!
  }
`;

const resolvers = {
  Query: {
    me: (_, __, ctx) => ctx.user || null,

    products: () => {
      const rows = db.prepare(`${PRODUCT_SELECT} ORDER BY NgayDang DESC, ID DESC`).all();
      return rows.map(formatProduct);
    },

    product: (_, { id }) => {
      const row = db.prepare(`${PRODUCT_SELECT} WHERE ID = ?`).get(Number(id));
      return formatProduct(row);
    },

    reviews: (_, { productId }) => {
      return db
        .prepare(
          `SELECT ID AS id, SanPhamID AS productId, NguoiDanhGia AS authorName,
                  SoSao AS rating, NoiDung AS comment, NgayTao AS createdAt
           FROM DANH_GIA WHERE SanPhamID = ? ORDER BY NgayTao DESC, ID DESC`
        )
        .all(Number(productId));
    },

    allReviews: () => {
      return db
        .prepare(
          `SELECT ID AS id, SanPhamID AS productId, NguoiDanhGia AS authorName,
                  SoSao AS rating, NoiDung AS comment, NgayTao AS createdAt
           FROM DANH_GIA ORDER BY NgayTao DESC, ID DESC`
        )
        .all();
    },

    users: (_, __, ctx) => {
      requireMinRank(ctx, ROLES.ADMIN, 'xem danh sách người dùng');
      const rows = db
        .prepare(
          `SELECT ID AS id, HoTen AS name, Email AS email, CapDo AS rank
           FROM NGUOI_DUNG ORDER BY CapDo DESC, ID ASC`
        )
        .all();
      return rows.map(formatUser);
    },

    user: (_, { name, email }, ctx) => {
      const currentUser = requireAuth(ctx);
      const target = db
        .prepare(
          `SELECT ID AS id, HoTen AS name, Email AS email, CapDo AS rank
           FROM NGUOI_DUNG WHERE HoTen = ? OR Email = ?`
        )
        .get(name || null, email || null);
      if (!target) return null;
      if (currentUser.rank < ROLES.ADMIN && target.id !== currentUser.id) {
        throw new GraphQLError('Bạn không có quyền xem thông tin người dùng khác', {
          extensions: { code: 'FORBIDDEN' },
        });
      }
      return formatUser(target);
    },

    inquiries: (_, __, ctx) => {
      requireMinRank(ctx, ROLES.ADMIN, 'xem danh sách liên hệ đối tác');
      return db
        .prepare(
          `SELECT ID AS id, HoTen AS name, Email AS email, ToChuc AS organization,
                  LoaiHopTac AS type, NoiDung AS message, TrangThai AS status, NgayTao AS createdAt
           FROM LIEN_HE_DOI_TAC ORDER BY NgayTao DESC, ID DESC`
        )
        .all();
    },

    subscribers: (_, __, ctx) => {
      requireMinRank(ctx, ROLES.ADMIN, 'xem danh sách đăng ký bản tin');
      return db
        .prepare(
          `SELECT ID AS id, Email AS email, NgayDangKy AS createdAt
           FROM BAN_TIN ORDER BY NgayDangKy DESC, ID DESC`
        )
        .all();
    },

    siteStats: () => {
      const p = db
        .prepare(
          'SELECT COUNT(*) AS totalProducts, COALESCE(SUM(LuotXem), 0) AS totalViews, COALESCE(SUM(LuotClickDoiTac), 0) AS totalPartnerClicks FROM SAN_PHAM'
        )
        .get();
      const r = db
        .prepare('SELECT COUNT(*) AS totalReviews, COALESCE(AVG(SoSao), 0) AS avgRating FROM DANH_GIA')
        .get();
      const i = db.prepare('SELECT COUNT(*) AS totalInquiries FROM LIEN_HE_DOI_TAC').get();
      const s = db.prepare('SELECT COUNT(*) AS totalSubscribers FROM BAN_TIN').get();
      return {
        totalProducts: Number(p?.totalProducts || 0),
        totalViews: Number(p?.totalViews || 0),
        totalPartnerClicks: Number(p?.totalPartnerClicks || 0),
        totalReviews: Number(r?.totalReviews || 0),
        totalInquiries: Number(i?.totalInquiries || 0),
        totalSubscribers: Number(s?.totalSubscribers || 0),
        avgRating: r?.totalReviews ? Math.round(Number(r.avgRating) * 10) / 10 : 0,
      };
    },
  },

  Mutation: {
    signup: (_, { name, email, password }) => {
      const trimmedName = name.trim();
      const trimmedEmail = email.trim();
      if (!trimmedName || !trimmedEmail || !password) {
        throw new GraphQLError('Vui lòng điền đầy đủ tên, email và mật khẩu');
      }
      const existing = db
        .prepare('SELECT ID FROM NGUOI_DUNG WHERE HoTen = ? OR Email = ?')
        .get(trimmedName, trimmedEmail);
      if (existing) {
        throw new GraphQLError('Tên hoặc Email đã bị sử dụng rồi');
      }
      db.prepare(
        'INSERT INTO NGUOI_DUNG (HoTen, Email, MatKhau, CapDo) VALUES (?, ?, ?, ?)'
      ).run(trimmedName, trimmedEmail, password, ROLES.USER);
      return 'Đăng ký thành công!';
    },

    signin: (_, { tt, password }) => {
      const user = db
        .prepare(
          `SELECT ID AS id, HoTen AS name, Email AS email, CapDo AS rank
           FROM NGUOI_DUNG WHERE (HoTen = ? OR Email = ?) AND MatKhau = ?`
        )
        .get(tt, tt, password);
      if (!user) throw new GraphQLError('Sai thông tin đăng nhập');
      return genToken(user);
    },

    signout: (_, __, ctx) => {
      if (!ctx.token) throw new GraphQLError('Chưa đăng nhập');
      blacklist.add(ctx.token);
      return true;
    },

    bootstrapAdmin: (_, __, ctx) => {
      const currentUser = requireAuth(ctx);
      const adminRow = db
        .prepare('SELECT COUNT(*) AS count FROM NGUOI_DUNG WHERE CapDo = ?')
        .get(ROLES.ADMIN);
      if (adminRow.count > 0 && currentUser.rank < ROLES.ADMIN) {
        throw new GraphQLError(
          'Hệ thống đã có Admin. Vui lòng liên hệ Admin để được cấp quyền!',
          { extensions: { code: 'FORBIDDEN' } }
        );
      }
      db.prepare('UPDATE NGUOI_DUNG SET CapDo = ? WHERE ID = ?').run(ROLES.ADMIN, currentUser.id);
      const updated = db
        .prepare('SELECT ID AS id, HoTen AS name, Email AS email, CapDo AS rank FROM NGUOI_DUNG WHERE ID = ?')
        .get(currentUser.id);
      return formatUser(updated);
    },

    setUserRank: (_, { identify, rank }, ctx) => {
      const currentUser = requireMinRank(ctx, ROLES.ADMIN, 'phân quyền người dùng');
      if (![ROLES.USER, ROLES.COLLABORATOR, ROLES.ADMIN].includes(rank)) {
        throw new GraphQLError('Cấp độ phân quyền không hợp lệ (chỉ chấp nhận 0, 1, 2)');
      }
      const target = db
        .prepare('SELECT ID AS id FROM NGUOI_DUNG WHERE HoTen = ? OR Email = ?')
        .get(identify.name || null, identify.email || null);
      if (!target) throw new GraphQLError('Không tìm thấy người dùng');
      if (target.id === currentUser.id && rank < ROLES.ADMIN) {
        throw new GraphQLError('Bạn không thể tự hạ quyền Admin của chính mình');
      }
      const res = db.prepare('UPDATE NGUOI_DUNG SET CapDo = ? WHERE ID = ?').run(rank, target.id);
      return res.changes > 0;
    },

    deleteUser: (_, { id }, ctx) => {
      const currentUser = requireMinRank(ctx, ROLES.ADMIN, 'xóa người dùng');
      if (id === currentUser.id) {
        throw new GraphQLError('Bạn không thể tự xóa tài khoản của chính mình');
      }
      const res = db.prepare('DELETE FROM NGUOI_DUNG WHERE ID = ?').run(id);
      return res.changes > 0;
    },

    addProduct: (
      _,
      { name, image, description, category, brand, price, specs, buyUrl, sponsored },
      ctx
    ) => {
      requireMinRank(ctx, ROLES.COLLABORATOR, 'thêm sản phẩm');
      if (!name || !name.trim()) {
        throw new GraphQLError('Tên sản phẩm không được để trống');
      }
      const createdAt = new Date().toISOString();
      const res = db
        .prepare(
          `INSERT INTO SAN_PHAM
           (TenSP, HinhAnh, MoTa, NgayDang, DanhMuc, ThuongHieu, GiaThamKhao, ThongSo, LinkDoiTac, TaiTro)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          name.trim(),
          toBuffer(image),
          description || '',
          createdAt,
          (category || 'Khác').trim(),
          (brand || '').trim(),
          Math.max(0, Number(price || 0)),
          (specs || '').trim(),
          (buyUrl || '').trim(),
          sponsored ? 1 : 0
        );
      const inserted = db.prepare(`${PRODUCT_SELECT} WHERE ID = ?`).get(Number(res.lastInsertRowid));
      return formatProduct(inserted);
    },

    editProduct: (
      _,
      { id, name, image, description, category, brand, price, specs, buyUrl, sponsored },
      ctx
    ) => {
      requireMinRank(ctx, ROLES.COLLABORATOR, 'chỉnh sửa sản phẩm');
      if (!name || !name.trim()) {
        throw new GraphQLError('Tên sản phẩm không được để trống');
      }
      const numId = Number(id);
      const existing = db.prepare(`${PRODUCT_SELECT} WHERE ID = ?`).get(numId);
      if (!existing) throw new GraphQLError('Không tìm thấy sản phẩm');

      const nextCategory = category !== undefined && category !== null ? category.trim() : existing.category;
      const nextBrand = brand !== undefined && brand !== null ? brand.trim() : existing.brand;
      const nextPrice = price !== undefined && price !== null ? Math.max(0, Number(price)) : existing.price;
      const nextSpecs = specs !== undefined && specs !== null ? specs.trim() : existing.specs;
      const nextBuyUrl = buyUrl !== undefined && buyUrl !== null ? buyUrl.trim() : existing.buyUrl;
      const nextSponsored =
        sponsored !== undefined && sponsored !== null ? (sponsored ? 1 : 0) : existing.sponsored;

      if (image !== undefined && image !== null) {
        db.prepare(
          `UPDATE SAN_PHAM
           SET TenSP = ?, HinhAnh = ?, MoTa = ?, DanhMuc = ?, ThuongHieu = ?, GiaThamKhao = ?,
               ThongSo = ?, LinkDoiTac = ?, TaiTro = ?
           WHERE ID = ?`
        ).run(
          name.trim(),
          toBuffer(image),
          description || '',
          nextCategory,
          nextBrand,
          nextPrice,
          nextSpecs,
          nextBuyUrl,
          nextSponsored,
          numId
        );
      } else {
        db.prepare(
          `UPDATE SAN_PHAM
           SET TenSP = ?, MoTa = ?, DanhMuc = ?, ThuongHieu = ?, GiaThamKhao = ?,
               ThongSo = ?, LinkDoiTac = ?, TaiTro = ?
           WHERE ID = ?`
        ).run(
          name.trim(),
          description || '',
          nextCategory,
          nextBrand,
          nextPrice,
          nextSpecs,
          nextBuyUrl,
          nextSponsored,
          numId
        );
      }

      const updated = db.prepare(`${PRODUCT_SELECT} WHERE ID = ?`).get(numId);
      return formatProduct(updated);
    },

    delProduct: (_, { id }, ctx) => {
      requireMinRank(ctx, ROLES.ADMIN, 'xóa sản phẩm');
      db.prepare('DELETE FROM DANH_GIA WHERE SanPhamID = ?').run(Number(id));
      const res = db.prepare('DELETE FROM SAN_PHAM WHERE ID = ?').run(Number(id));
      return res.changes > 0;
    },

    recordProductView: (_, { id }) => {
      const numId = Number(id);
      db.prepare('UPDATE SAN_PHAM SET LuotXem = LuotXem + 1 WHERE ID = ?').run(numId);
      const row = db.prepare('SELECT LuotXem AS views FROM SAN_PHAM WHERE ID = ?').get(numId);
      return Number(row?.views || 0);
    },

    recordPartnerClick: (_, { id }) => {
      const numId = Number(id);
      db.prepare('UPDATE SAN_PHAM SET LuotClickDoiTac = LuotClickDoiTac + 1 WHERE ID = ?').run(numId);
      const row = db.prepare('SELECT LuotClickDoiTac AS clicks FROM SAN_PHAM WHERE ID = ?').get(numId);
      return Number(row?.clicks || 0);
    },

    addReview: (_, { productId, authorName, rating, comment }, ctx) => {
      const safeRating = Math.min(5, Math.max(1, Math.round(Number(rating) || 5)));
      const trimmedComment = (comment || '').trim();
      const author = (ctx.user?.name || authorName || '').trim();
      if (!author) throw new GraphQLError('Vui lòng nhập tên của bạn');
      if (!trimmedComment) throw new GraphQLError('Vui lòng nhập nội dung đánh giá');

      const createdAt = new Date().toISOString();
      const res = db
        .prepare(
          'INSERT INTO DANH_GIA (SanPhamID, NguoiDanhGia, SoSao, NoiDung, NgayTao) VALUES (?, ?, ?, ?, ?)'
        )
        .run(Number(productId), author, safeRating, trimmedComment, createdAt);

      return {
        id: String(res.lastInsertRowid),
        productId: String(productId),
        authorName: author,
        rating: safeRating,
        comment: trimmedComment,
        createdAt,
      };
    },

    delReview: (_, { id }, ctx) => {
      requireMinRank(ctx, ROLES.ADMIN, 'xóa đánh giá');
      const res = db.prepare('DELETE FROM DANH_GIA WHERE ID = ?').run(Number(id));
      return res.changes > 0;
    },

    submitInquiry: (_, { name, email, organization, type, message }) => {
      if (!name?.trim() || !email?.trim() || !message?.trim()) {
        throw new GraphQLError('Vui lòng điền đầy đủ họ tên, email và nội dung liên hệ');
      }
      const createdAt = new Date().toISOString();
      const res = db
        .prepare(
          `INSERT INTO LIEN_HE_DOI_TAC (HoTen, Email, ToChuc, LoaiHopTac, NoiDung, TrangThai, NgayTao)
           VALUES (?, ?, ?, ?, ?, 'Mới', ?)`
        )
        .run(
          name.trim(),
          email.trim(),
          (organization || '').trim(),
          (type || 'Tài trợ sản phẩm').trim(),
          message.trim(),
          createdAt
        );
      return {
        id: String(res.lastInsertRowid),
        name: name.trim(),
        email: email.trim(),
        organization: (organization || '').trim(),
        type: (type || 'Tài trợ sản phẩm').trim(),
        message: message.trim(),
        status: 'Mới',
        createdAt,
      };
    },

    updateInquiryStatus: (_, { id, status }, ctx) => {
      requireMinRank(ctx, ROLES.ADMIN, 'cập nhật trạng thái liên hệ');
      const res = db
        .prepare('UPDATE LIEN_HE_DOI_TAC SET TrangThai = ? WHERE ID = ?')
        .run(status, Number(id));
      return res.changes > 0;
    },

    subscribeNewsletter: (_, { email }) => {
      const trimmed = (email || '').trim().toLowerCase();
      if (!trimmed || !trimmed.includes('@')) {
        throw new GraphQLError('Vui lòng nhập địa chỉ email hợp lệ');
      }
      const existing = db.prepare('SELECT ID FROM BAN_TIN WHERE Email = ?').get(trimmed);
      if (existing) {
        return 'Email này đã đăng ký nhận bản tin trước đó!';
      }
      db.prepare('INSERT INTO BAN_TIN (Email, NgayDangKy) VALUES (?, ?)').run(
        trimmed,
        new Date().toISOString()
      );
      return 'Đăng ký nhận bản tin sản phẩm mới thành công!';
    },

    clearAllUsers: (_, __, ctx) => {
      const currentUser = requireMinRank(ctx, ROLES.ADMIN, 'xóa toàn bộ người dùng');
      db.prepare('DELETE FROM NGUOI_DUNG WHERE ID <> ?').run(currentUser.id);
      return true;
    },
  },
};

const server = new ApolloServer({ typeDefs, resolvers });
const { url } = await startStandaloneServer(server, {
  listen: { port: PORT },
  context: async ({ req }) => {
    const token = (req.headers.authorization || '').replace('Bearer ', '').trim();
    if (!token || blacklist.has(token)) return {};
    try {
      const { id } = jwt.verify(token, SECRET);
      const row = db
        .prepare(
          'SELECT ID AS id, HoTen AS name, Email AS email, CapDo AS rank FROM NGUOI_DUNG WHERE ID = ?'
        )
        .get(Number(id));
      const user = formatUser(row);
      if (!user) return {};
      return { user, userId: user.id, token };
    } catch {
      return {};
    }
  },
});

console.log(`Server chạy tại: ${url}`);
console.log(`CSDL SQLite: ${DB_FILE}`);

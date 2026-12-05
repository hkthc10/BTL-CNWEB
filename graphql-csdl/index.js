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
  USER: 0,         // Người dùng bình thường
  COLLABORATOR: 1, // Cộng tác viên
  ADMIN: 2,        // Admin
};

const ROLE_NAMES = {
  [ROLES.USER]: 'Người dùng',
  [ROLES.COLLABORATOR]: 'Cộng tác viên',
  [ROLES.ADMIN]: 'Admin',
};

const getRoleName = (rank) => ROLE_NAMES[rank] || 'Người dùng';
const genToken = (user) => jwt.sign({ id: user.id }, SECRET);

// Khởi tạo SQLite (tự tạo file database.db và các bảng nếu chưa có)
const db = new DatabaseSync(DB_FILE);
db.exec(`
  CREATE TABLE IF NOT EXISTS NGUOI_DUNG (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    HoTen TEXT NOT NULL UNIQUE,
    Email TEXT NOT NULL UNIQUE,
    MatKhau TEXT NOT NULL,
    Cap_Do INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS SAN_PHAM (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    TenSP TEXT NOT NULL,
    HinhAnh BLOB,
    MoTa TEXT,
    NgayDang TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

// Chuyển đổi ảnh giữa Base64 (GraphQL) và Buffer/BLOB (SQLite)
const toBuffer = (base64Str) => {
  if (!base64Str) return null;
  const cleaned = base64Str.includes(',') ? base64Str.split(',')[1] : base64Str;
  return Buffer.from(cleaned, 'base64');
};

const formatProduct = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    image: row.image ? Buffer.from(row.image).toString('base64') : '',
    description: row.description,
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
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
  }

  type Query {
    me: User
    products: [Product!]!
    product(id: ID!): Product
    users: [User!]!
    user(name: String, email: String): User
  }

  type Mutation {
    signup(name: String!, email: String!, password: String!): String!
    signin(tt: String!, password: String!): String!
    signout: Boolean!
    bootstrapAdmin: User!
    setUserRank(identify: Identify!, rank: Int!): Boolean!
    deleteUser(id: Int!): Boolean!
    addProduct(name: String!, image: String, description: String): Product!
    editProduct(id: ID!, name: String!, image: String, description: String): Product!
    delProduct(id: ID!): Boolean!
    clearAllUsers: Boolean!
  }
`;

const resolvers = {
  Query: {
    me: (_, __, ctx) => ctx.user || null,

    products: () => {
      const rows = db
        .prepare(
          `SELECT ID AS id, TenSP AS name, HinhAnh AS image, MoTa AS description, NgayDang AS createdAt
           FROM SAN_PHAM
           ORDER BY NgayDang DESC, ID DESC`
        )
        .all();
      return rows.map(formatProduct);
    },

    product: (_, { id }) => {
      const row = db
        .prepare(
          `SELECT ID AS id, TenSP AS name, HinhAnh AS image, MoTa AS description, NgayDang AS createdAt
           FROM SAN_PHAM WHERE ID = ?`
        )
        .get(Number(id));
      return formatProduct(row);
    },

    users: (_, __, ctx) => {
      requireMinRank(ctx, ROLES.ADMIN, 'xem danh sách người dùng');
      const rows = db
        .prepare(
          `SELECT ID AS id, HoTen AS name, Email AS email, Cap_Do AS rank
           FROM NGUOI_DUNG
           ORDER BY Cap_Do DESC, ID ASC`
        )
        .all();
      return rows.map(formatUser);
    },

    user: (_, { name, email }, ctx) => {
      const currentUser = requireAuth(ctx);
      const target = db
        .prepare(
          `SELECT ID AS id, HoTen AS name, Email AS email, Cap_Do AS rank
           FROM NGUOI_DUNG
           WHERE HoTen = ? OR Email = ?`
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
        'INSERT INTO NGUOI_DUNG (HoTen, Email, MatKhau, Cap_Do) VALUES (?, ?, ?, ?)'
      ).run(trimmedName, trimmedEmail, password, ROLES.USER);

      return 'Đăng ký thành công!';
    },

    signin: (_, { tt, password }) => {
      const user = db
        .prepare(
          `SELECT ID AS id, HoTen AS name, Email AS email, Cap_Do AS rank
           FROM NGUOI_DUNG
           WHERE (HoTen = ? OR Email = ?) AND MatKhau = ?`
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
        .prepare('SELECT COUNT(*) AS count FROM NGUOI_DUNG WHERE Cap_Do = ?')
        .get(ROLES.ADMIN);

      if (adminRow.count > 0 && currentUser.rank < ROLES.ADMIN) {
        throw new GraphQLError(
          'Hệ thống đã có Admin. Vui lòng liên hệ Admin để được cấp quyền!',
          { extensions: { code: 'FORBIDDEN' } }
        );
      }

      db.prepare('UPDATE NGUOI_DUNG SET Cap_Do = ? WHERE ID = ?').run(
        ROLES.ADMIN,
        currentUser.id
      );

      const updated = db
        .prepare(
          'SELECT ID AS id, HoTen AS name, Email AS email, Cap_Do AS rank FROM NGUOI_DUNG WHERE ID = ?'
        )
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

      if (!target) {
        throw new GraphQLError('Không tìm thấy người dùng');
      }

      if (target.id === currentUser.id && rank < ROLES.ADMIN) {
        throw new GraphQLError('Bạn không thể tự hạ quyền Admin của chính mình');
      }

      const res = db
        .prepare('UPDATE NGUOI_DUNG SET Cap_Do = ? WHERE ID = ?')
        .run(rank, target.id);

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

    addProduct: (_, { name, image, description }, ctx) => {
      requireMinRank(ctx, ROLES.COLLABORATOR, 'thêm sản phẩm');

      if (!name || !name.trim()) {
        throw new GraphQLError('Tên sản phẩm không được để trống');
      }

      const createdAt = new Date().toISOString();
      const res = db
        .prepare(
          'INSERT INTO SAN_PHAM (TenSP, HinhAnh, MoTa, NgayDang) VALUES (?, ?, ?, ?)'
        )
        .run(name.trim(), toBuffer(image), description || null, createdAt);

      const inserted = db
        .prepare(
          `SELECT ID AS id, TenSP AS name, HinhAnh AS image, MoTa AS description, NgayDang AS createdAt
           FROM SAN_PHAM WHERE ID = ?`
        )
        .get(Number(res.lastInsertRowid));

      return formatProduct(inserted);
    },

    editProduct: (_, { id, name, image, description }, ctx) => {
      requireMinRank(ctx, ROLES.COLLABORATOR, 'chỉnh sửa sản phẩm');

      if (!name || !name.trim()) {
        throw new GraphQLError('Tên sản phẩm không được để trống');
      }

      const numId = Number(id);
      const hasNewImage = image !== undefined && image !== null;

      let res;
      if (hasNewImage) {
        res = db
          .prepare('UPDATE SAN_PHAM SET TenSP = ?, HinhAnh = ?, MoTa = ? WHERE ID = ?')
          .run(name.trim(), toBuffer(image), description || null, numId);
      } else {
        res = db
          .prepare('UPDATE SAN_PHAM SET TenSP = ?, MoTa = ? WHERE ID = ?')
          .run(name.trim(), description || null, numId);
      }

      if (res.changes === 0) throw new GraphQLError('Không tìm thấy sản phẩm');

      const updated = db
        .prepare(
          `SELECT ID AS id, TenSP AS name, HinhAnh AS image, MoTa AS description, NgayDang AS createdAt
           FROM SAN_PHAM WHERE ID = ?`
        )
        .get(numId);

      return formatProduct(updated);
    },

    delProduct: (_, { id }, ctx) => {
      requireMinRank(ctx, ROLES.ADMIN, 'xóa sản phẩm');
      const res = db.prepare('DELETE FROM SAN_PHAM WHERE ID = ?').run(Number(id));
      return res.changes > 0;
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
          'SELECT ID AS id, HoTen AS name, Email AS email, Cap_Do AS rank FROM NGUOI_DUNG WHERE ID = ?'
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

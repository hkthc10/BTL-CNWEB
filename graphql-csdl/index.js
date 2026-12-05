import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { GraphQLError } from 'graphql';
import jwt from 'jsonwebtoken';
import sql from 'mssql';

const SECRET = 'bi_mat';
const blacklist = new Set();

export const ROLES = {
  USER: 0,         // Người dùng bình thường
  COLLABORATOR: 1, // Cộng tác viên (dùng được một số chức năng của Admin: thêm/sửa sản phẩm)
  ADMIN: 2,        // Quản trị viên (toàn quyền)
};

const ROLE_NAMES = {
  [ROLES.USER]: 'Người dùng',
  [ROLES.COLLABORATOR]: 'Cộng tác viên',
  [ROLES.ADMIN]: 'Admin',
};

const getRoleName = (rank) => ROLE_NAMES[rank] || 'Người dùng';

const genToken = (user) => jwt.sign({ id: user.id }, SECRET);

const dbConfig = {
  user: 'sa',
  password: '123456',
  server: 'localhost',
  database: 'Quan_ly_San_Pham',
  options: { encrypt: false, trustServerCertificate: true }
};

let poolPromise = null;
const getPool = () => {
  if (!poolPromise) {
    poolPromise = sql.connect(dbConfig)
      .then(async (pool) => {
        await pool.request().query(`
          IF COL_LENGTH('SAN_PHAM', 'NgayDang') IS NULL
          BEGIN
            ALTER TABLE SAN_PHAM
            ADD NgayDang DATETIME NOT NULL CONSTRAINT DF_SAN_PHAM_NgayDang DEFAULT GETDATE();
          END
        `);
        return pool;
      })
      .catch((err) => {
        poolPromise = null;
        throw err;
      });
  }
  return poolPromise;
};

// Hàm hỗ trợ chuyển đổi ảnh giữa Base64 (GraphQL) và Buffer (VARBINARY trong SQL)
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
    image: row.image ? row.image.toString('base64') : '',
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

// Các hàm kiểm tra xác thực và phân quyền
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
    me: (_, __, ctx) => {
      return ctx.user || null;
    },

    products: async () => {
      const pool = await getPool();
      const res = await pool.request().query(`
        SELECT ID AS id, TenSP AS name, HinhAnh AS image, MoTa AS description, NgayDang AS createdAt
        FROM SAN_PHAM
        ORDER BY NgayDang DESC, ID DESC
      `);
      return res.recordset.map(formatProduct);
    },

    product: async (_, { id }) => {
      const pool = await getPool();
      const res = await pool.request()
        .input('id', sql.Int, Number(id))
        .query(`
          SELECT ID AS id, TenSP AS name, HinhAnh AS image, MoTa AS description, NgayDang AS createdAt
          FROM SAN_PHAM WHERE ID = @id
        `);
      return formatProduct(res.recordset[0]);
    },

    // Chỉ Admin mới được xem danh sách toàn bộ người dùng
    users: async (_, __, ctx) => {
      requireMinRank(ctx, ROLES.ADMIN, 'xem danh sách người dùng');
      const pool = await getPool();
      const res = await pool.request().query(`
        SELECT ID AS id, HoTen AS name, Email AS email, Cap_Do AS rank 
        FROM NGUOI_DUNG
        ORDER BY Cap_Do DESC, ID ASC
      `);
      return res.recordset.map(formatUser);
    },

    // Người dùng thường & Cộng tác viên chỉ xem được thông tin của chính mình; Admin xem được tất cả
    user: async (_, { name, email }, ctx) => {
      const currentUser = requireAuth(ctx);
      const pool = await getPool();
      const res = await pool.request()
        .input('name', sql.NVarChar(255), name || null)
        .input('email', sql.VarChar(50), email || null)
        .query(`
          SELECT ID AS id, HoTen AS name, Email AS email, Cap_Do AS rank 
          FROM NGUOI_DUNG 
          WHERE HoTen = @name OR Email = @email
        `);
      const target = res.recordset[0];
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
    signup: async (_, { name, email, password }) => {
      const trimmedName = name.trim();
      const trimmedEmail = email.trim();
      if (!trimmedName || !trimmedEmail || !password) {
        throw new GraphQLError('Vui lòng điền đầy đủ tên, email và mật khẩu');
      }

      const pool = await getPool();
      const check = await pool.request()
        .input('name', sql.NVarChar(255), trimmedName)
        .input('email', sql.VarChar(50), trimmedEmail)
        .query('SELECT ID FROM NGUOI_DUNG WHERE HoTen = @name OR Email = @email');

      if (check.recordset.length > 0) {
        throw new GraphQLError('Tên hoặc Email đã bị sử dụng rồi');
      }

      await pool.request()
        .input('name', sql.NVarChar(255), trimmedName)
        .input('email', sql.VarChar(50), trimmedEmail)
        .input('password', sql.VarChar(255), password)
        .input('rank', sql.Int, ROLES.USER)
        .query(`
          INSERT INTO NGUOI_DUNG (HoTen, Email, MatKhau, Cap_Do) 
          VALUES (@name, @email, @password, @rank)
        `);

      return 'Đăng ký thành công!';
    },

    signin: async (_, { tt, password }) => {
      const pool = await getPool();
      const res = await pool.request()
        .input('tt', sql.NVarChar(255), tt)
        .input('password', sql.VarChar(255), password)
        .query(`
          SELECT ID AS id, HoTen AS name, Email AS email, Cap_Do AS rank
          FROM NGUOI_DUNG 
          WHERE (HoTen = @tt OR Email = @tt) AND MatKhau = @password
        `);

      const user = res.recordset[0];
      if (!user) throw new GraphQLError('Sai thông tin đăng nhập');
      return genToken(user);
    },

    signout: (_, __, ctx) => {
      if (!ctx.token) throw new GraphQLError('Chưa đăng nhập');
      blacklist.add(ctx.token);
      return true;
    },

    // Khởi tạo tài khoản Admin đầu tiên nếu hệ thống chưa có Admin nào
    bootstrapAdmin: async (_, __, ctx) => {
      const currentUser = requireAuth(ctx);
      const pool = await getPool();
      const adminCheck = await pool.request()
        .input('adminRank', sql.Int, ROLES.ADMIN)
        .query('SELECT COUNT(*) AS count FROM NGUOI_DUNG WHERE Cap_Do = @adminRank');

      if (adminCheck.recordset[0].count > 0 && currentUser.rank < ROLES.ADMIN) {
        throw new GraphQLError(
          'Hệ thống đã có Admin. Vui lòng liên hệ Admin để được cấp quyền!',
          { extensions: { code: 'FORBIDDEN' } }
        );
      }

      const updated = await pool.request()
        .input('id', sql.Int, currentUser.id)
        .input('rank', sql.Int, ROLES.ADMIN)
        .query(`
          UPDATE NGUOI_DUNG
          SET Cap_Do = @rank
          OUTPUT INSERTED.ID AS id, INSERTED.HoTen AS name, INSERTED.Email AS email, INSERTED.Cap_Do AS rank
          WHERE ID = @id
        `);

      return formatUser(updated.recordset[0]);
    },

    // Chỉ Admin mới được phân quyền cho người dùng (0: Người dùng, 1: Cộng tác viên, 2: Admin)
    setUserRank: async (_, { identify, rank }, ctx) => {
      const currentUser = requireMinRank(ctx, ROLES.ADMIN, 'phân quyền người dùng');

      if (![ROLES.USER, ROLES.COLLABORATOR, ROLES.ADMIN].includes(rank)) {
        throw new GraphQLError('Cấp độ phân quyền không hợp lệ (chỉ chấp nhận 0, 1, 2)');
      }

      const pool = await getPool();
      const targetRes = await pool.request()
        .input('name', sql.NVarChar(255), identify.name || null)
        .input('email', sql.VarChar(50), identify.email || null)
        .query('SELECT ID AS id FROM NGUOI_DUNG WHERE HoTen = @name OR Email = @email');

      const target = targetRes.recordset[0];
      if (!target) {
        throw new GraphQLError('Không tìm thấy người dùng');
      }

      if (target.id === currentUser.id && rank < ROLES.ADMIN) {
        throw new GraphQLError('Bạn không thể tự hạ quyền Admin của chính mình');
      }

      const res = await pool.request()
        .input('id', sql.Int, target.id)
        .input('rank', sql.Int, rank)
        .query('UPDATE NGUOI_DUNG SET Cap_Do = @rank WHERE ID = @id');

      return res.rowsAffected[0] > 0;
    },

    // Chỉ Admin mới được xóa người dùng
    deleteUser: async (_, { id }, ctx) => {
      const currentUser = requireMinRank(ctx, ROLES.ADMIN, 'xóa người dùng');

      if (id === currentUser.id) {
        throw new GraphQLError('Bạn không thể tự xóa tài khoản của chính mình');
      }

      const pool = await getPool();
      const res = await pool.request()
        .input('id', sql.Int, id)
        .query('DELETE FROM NGUOI_DUNG WHERE ID = @id');

      return res.rowsAffected[0] > 0;
    },

    // Cộng tác viên (rank >= 1) và Admin (rank === 2) được thêm sản phẩm
    addProduct: async (_, { name, image, description }, ctx) => {
      requireMinRank(ctx, ROLES.COLLABORATOR, 'thêm sản phẩm');

      if (!name || !name.trim()) {
        throw new GraphQLError('Tên sản phẩm không được để trống');
      }

      const pool = await getPool();
      const res = await pool.request()
        .input('name', sql.NVarChar(255), name.trim())
        .input('image', sql.VarBinary(sql.MAX), toBuffer(image))
        .input('description', sql.NVarChar(500), description || null)
        .query(`
          INSERT INTO SAN_PHAM (TenSP, HinhAnh, MoTa, NgayDang)
          OUTPUT INSERTED.ID AS id, INSERTED.TenSP AS name, INSERTED.HinhAnh AS image, INSERTED.MoTa AS description, INSERTED.NgayDang AS createdAt
          VALUES (@name, @image, @description, GETDATE())
        `);
      return formatProduct(res.recordset[0]);
    },

    // Cộng tác viên (rank >= 1) và Admin (rank === 2) được sửa sản phẩm
    editProduct: async (_, { id, name, image, description }, ctx) => {
      requireMinRank(ctx, ROLES.COLLABORATOR, 'chỉnh sửa sản phẩm');

      if (!name || !name.trim()) {
        throw new GraphQLError('Tên sản phẩm không được để trống');
      }

      const pool = await getPool();
      const hasNewImage = image !== undefined && image !== null;

      let res;
      if (hasNewImage) {
        res = await pool.request()
          .input('id', sql.Int, Number(id))
          .input('name', sql.NVarChar(255), name.trim())
          .input('image', sql.VarBinary(sql.MAX), toBuffer(image))
          .input('description', sql.NVarChar(500), description || null)
          .query(`
            UPDATE SAN_PHAM
            SET TenSP = @name, HinhAnh = @image, MoTa = @description
            OUTPUT INSERTED.ID AS id, INSERTED.TenSP AS name, INSERTED.HinhAnh AS image, INSERTED.MoTa AS description, INSERTED.NgayDang AS createdAt
            WHERE ID = @id
          `);
      } else {
        res = await pool.request()
          .input('id', sql.Int, Number(id))
          .input('name', sql.NVarChar(255), name.trim())
          .input('description', sql.NVarChar(500), description || null)
          .query(`
            UPDATE SAN_PHAM
            SET TenSP = @name, MoTa = @description
            OUTPUT INSERTED.ID AS id, INSERTED.TenSP AS name, INSERTED.HinhAnh AS image, INSERTED.MoTa AS description, INSERTED.NgayDang AS createdAt
            WHERE ID = @id
          `);
      }

      if (res.recordset.length === 0) throw new GraphQLError('Không tìm thấy sản phẩm');
      return formatProduct(res.recordset[0]);
    },

    // Chỉ Admin (rank === 2) mới được xóa sản phẩm (Cộng tác viên không được xóa)
    delProduct: async (_, { id }, ctx) => {
      requireMinRank(ctx, ROLES.ADMIN, 'xóa sản phẩm');

      const pool = await getPool();
      const res = await pool.request()
        .input('id', sql.Int, Number(id))
        .query('DELETE FROM SAN_PHAM WHERE ID = @id');
      return res.rowsAffected[0] > 0;
    },

    // Chỉ Admin mới được xóa toàn bộ người dùng khác (giữ lại tài khoản Admin đang thao tác)
    clearAllUsers: async (_, __, ctx) => {
      const currentUser = requireMinRank(ctx, ROLES.ADMIN, 'xóa toàn bộ người dùng');
      const pool = await getPool();
      await pool.request()
        .input('currentId', sql.Int, currentUser.id)
        .query('DELETE FROM NGUOI_DUNG WHERE ID <> @currentId');
      return true;
    },
  },
};

const server = new ApolloServer({ typeDefs, resolvers });
const { url } = await startStandaloneServer(server, {
  listen: { port: 4000 },
  context: async ({ req }) => {
    const token = (req.headers.authorization || '').replace('Bearer ', '').trim();
    if (!token || blacklist.has(token)) return {};
    try {
      const { id } = jwt.verify(token, SECRET);
      const pool = await getPool();
      const res = await pool.request()
        .input('id', sql.Int, Number(id))
        .query(`
          SELECT ID AS id, HoTen AS name, Email AS email, Cap_Do AS rank
          FROM NGUOI_DUNG
          WHERE ID = @id
        `);
      const user = formatUser(res.recordset[0]);
      if (!user) return {};
      return { user, userId: user.id, token };
    } catch {
      return {};
    }
  },
});

console.log(`Server chạy tại: ${url}`);

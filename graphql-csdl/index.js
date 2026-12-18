import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import jwt from 'jsonwebtoken';

const SECRET = 'bi_mat';
const blacklist = new Set();
const genToken = (user) => jwt.sign({ id: user.id }, SECRET);

let users = [];
let products = [];
let productRequests = [];

const clearAllUser = () => users = [];

const typeDefs = `#graphql
  input Identify @oneOf {
  name: String
  email: String
  }

  type User {
    name: String!,
    email: String!,
    password: String!,
    rank: Int!,
  }

  type Product { 
    id: ID!, 
    name: String!,
    image: String!,
    description: String,
    createdAt: String
  }

  type ProductRequest {
    id: ID!,
    name: String!,
    image: String!,
    description: String,
    requestedBy: String!
  }

  type Query {
    products: [Product!]!
    product(id: ID!): Product
    productRequests: [ProductRequest!]!
    users: [User!]!
    user(name: String, email: String): User
  }

  type Mutation {
    signup(name: String!, email: String!, password: String!): String!
    signin(tt: String!, password: String!): String!
    signout: Boolean!
    setUserRank(identify: Identify!, rank: Int!): Boolean!
    addProduct(name: String!, image: String!, description: String): Product!
    requestAddProduct(name: String!, image: String!, description: String, requestedBy: String!): ProductRequest!
    editProductRequest(id: ID!, name: String!, image: String!, description: String): ProductRequest!
    approveProductRequest(id: ID!): Product!
    rejectProductRequest(id: ID!): Boolean!
    editProduct(id: ID!, name: String!, image: String!, description: String): Product!
    delProduct(id: ID!): Boolean!
    clearAllUsers: Boolean
  }
`;

// 2. Xử lý logic
const resolvers = {
  Query: {
    products: () => products,
    product: (_, { id }) => products.find(p => p.id === id),
    productRequests: () => productRequests,
    users: () => users,
    user: (_, {name, email}) => users.find(u => u.name === name || u.email === email),
  },
  Mutation: {
    signup: (_, { name, email, password }) => {
      if (users.some(u => u.email === email)) {
        throw new Error("Email đã bị sử dụng rồi");
      }
      const newUser = { id: String(Date.now()), name: name, email: email, password: password, rank: 0 }
      users.push(newUser);
      return "";
    },
    signin: (_, { tt, password }) => {
      const user = users.find(u => (u.name === tt || u.email === tt) && u.password === password);
      if (!user) throw new Error('Sai thong tin');
      return genToken(user);
    },
    signout: (_, __, ctx) => {
      if (!ctx.token) throw new Error('Chua dang nhap');
      blacklist.add(ctx.token);
      return true;
    },
    addProduct: (_, { name, image, description }) => {
      const item = { id: String(Date.now()), name, image, description, createdAt: new Date().toISOString() };
      products.push(item);
      return item;
    },
    requestAddProduct: (_, { name, image, description, requestedBy }) => {
      const reqItem = { id: String(Date.now()), name, image, description, requestedBy };
      productRequests.push(reqItem);
      return reqItem;
    },
    editProductRequest: (_, { id, name, image, description }) => {
      const reqItem = productRequests.find(r => r.id === id);
      if (!reqItem) throw new Error('Không tìm thấy yêu cầu');
      reqItem.name = name;
      reqItem.image = image;
      reqItem.description = description;
      return reqItem;
    },
    approveProductRequest: (_, { id }) => {
      const idx = productRequests.findIndex(r => r.id === id);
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
      return item;
    },
    rejectProductRequest: (_, { id }) => {
      const idx = productRequests.findIndex(r => r.id === id);
      if (idx === -1) return false;
      productRequests.splice(idx, 1);
      return true;
    },
    editProduct: (_, { id, name, image, description }) => {
      const item = products.find(p => p.id === id);
      if (!item) throw new Error('Khong thay');
      item.name = name;
      item.image = image;
      item.description = description;
      return item;
    },
    delProduct: (_, { id }) => {
      const idx = products.findIndex(p => p.id === id);
      if (idx === -1) return false;
      products.splice(idx, 1);
      return true;
    },
    setUserRank: (_, {identify, rank}) => {
      const user = users.find(u => (u.name === identify.name || u.email === identify.email));
      if (!user) {
        return false;
      }
      user.rank = rank;
      return true;
    },
    clearAllUsers: () => {
      clearAllUser();
      return true;
    },
  },
};

// 3. Chạy server & kiểm tra token
const server = new ApolloServer({ typeDefs, resolvers });
const { url } = await startStandaloneServer(server, {
  listen: { port: 4000 },
  context: async ({ req }) => {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    if (!token || blacklist.has(token)) return {};
    try {
      const { id } = jwt.verify(token, SECRET);
      return { userId: id, token };
    } catch {
      return {};
    }
  },
});

console.log(url);
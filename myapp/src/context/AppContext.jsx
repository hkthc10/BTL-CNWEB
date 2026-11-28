import { createContext, useState } from 'react';

// 1. Khởi tạo Context
export const AppContext = createContext();

// 2. Tạo Provider để bọc toàn bộ ứng dụng
export function AppProvider({ children }) {
  // Khai báo các state muốn dùng chung toàn web ở đây
  const [user, setUser] = useState(null); // null = chưa đăng nhập, hoặc { name: 'An', role: 'admin' }

  return (
    <AppContext.Provider value={{ user, setUser }}>
      {children}
    </AppContext.Provider>
  );
}

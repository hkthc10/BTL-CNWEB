import { createContext, useState } from 'react';

// 1. Khởi tạo Context
// eslint-disable-next-line react-refresh/only-export-components
export const AppContext = createContext();

// 2. Tạo Provider để bọc toàn bộ ứng dụng
export function AppProvider({ children }) {
  // Khai báo các state muốn dùng chung toàn web ở đây
  const [user, setUser] = useState(() => {
    const savedUser = sessionStorage.getItem("User");
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <AppContext.Provider value={{ user, setUser, searchQuery, setSearchQuery }}>
      {children}
    </AppContext.Provider>
  );
}

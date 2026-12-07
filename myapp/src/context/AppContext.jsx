import { createContext, useCallback, useEffect, useState } from 'react';
import { callGraphQL } from '../api';

// eslint-disable-next-line react-refresh/only-export-components
export const AppContext = createContext();

const FAVORITES_KEY = 'cnweb_favorites_v1';
const COMPARE_KEY = 'cnweb_compare_v1';
const RECENT_KEY = 'cnweb_recent_v1';
const MAX_COMPARE = 3;
const MAX_RECENT = 6;

function readIdList(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function AppProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved === 'light' || saved === 'dark' ? saved : 'dark';
  });

  const [favorites, setFavorites] = useState(() => readIdList(FAVORITES_KEY));
  const [compareIds, setCompareIds] = useState(() => readIdList(COMPARE_KEY).slice(0, MAX_COMPARE));
  const [recentIds, setRecentIds] = useState(() => readIdList(RECENT_KEY).slice(0, MAX_RECENT));
  const [toasts, setToasts] = useState([]);

  const [user, setUserState] = useState(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      localStorage.removeItem('User');
      return null;
    }
    const savedUser = localStorage.getItem('User');
    try {
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });
  const [loadingUser, setLoadingUser] = useState(() => Boolean(localStorage.getItem('token')));

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const addRecentlyViewed = useCallback((id) => {
    if (!id) return;
    const strId = String(id);
    setRecentIds((prev) => {
      const next = [strId, ...prev.filter((x) => x !== strId)].slice(0, MAX_RECENT);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        // Bỏ qua nếu bộ nhớ đầy
      }
      return next;
    });
  }, []);

  const toggleFavorite = useCallback(
    (id) => {
      const strId = String(id);
      let added = false;
      setFavorites((prev) => {
        if (prev.includes(strId)) {
          added = false;
          const next = prev.filter((x) => x !== strId);
          localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
          return next;
        }
        added = true;
        const next = [...prev, strId];
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
        return next;
      });
      showToast(added ? 'Đã lưu vào danh sách yêu thích' : 'Đã bỏ khỏi danh sách yêu thích', added ? 'success' : 'secondary');
    },
    [showToast]
  );

  const isFavorite = useCallback((id) => favorites.includes(String(id)), [favorites]);

  const toggleCompare = useCallback(
    (id) => {
      const strId = String(id);
      setCompareIds((prev) => {
        if (prev.includes(strId)) {
          const next = prev.filter((x) => x !== strId);
          localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
          showToast('Đã gỡ khỏi danh sách so sánh', 'secondary');
          return next;
        }
        if (prev.length >= MAX_COMPARE) {
          showToast(`Chỉ có thể so sánh tối đa ${MAX_COMPARE} sản phẩm cùng lúc.`, 'warning');
          return prev;
        }
        const next = [...prev, strId];
        localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
        showToast(`Đã thêm vào bảng so sánh (${next.length}/${MAX_COMPARE})`, 'primary');
        return next;
      });
    },
    [showToast]
  );

  const clearCompare = useCallback(() => {
    setCompareIds([]);
    localStorage.removeItem(COMPARE_KEY);
    showToast('Đã xóa toàn bộ danh sách so sánh', 'secondary');
  }, [showToast]);

  const isCompared = useCallback((id) => compareIds.includes(String(id)), [compareIds]);

  const setTheme = useCallback((nextTheme) => {
    const valid = nextTheme === 'light' ? 'light' : 'dark';
    setThemeState(valid);
    localStorage.setItem('theme', valid);
    document.documentElement.setAttribute('data-bs-theme', valid);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      localStorage.setItem('theme', next);
      document.documentElement.setAttribute('data-bs-theme', next);
      return next;
    });
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-bs-theme', theme);
  }, [theme]);

  const setUser = useCallback((userData) => {
    setUserState(userData);
    if (userData) {
      localStorage.setItem('User', JSON.stringify(userData));
    } else {
      localStorage.removeItem('User');
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setUser(null);
      setLoadingUser(false);
      return null;
    }
    setLoadingUser(true);
    try {
      const data = await callGraphQL(`
        query {
          me {
            id
            name
            email
            rank
            roleName
          }
        }
      `);
      if (data.me) {
        setUser(data.me);
        return data.me;
      }
      localStorage.removeItem('token');
      setUser(null);
      return null;
    } catch {
      localStorage.removeItem('token');
      setUser(null);
      return null;
    } finally {
      setLoadingUser(false);
    }
  }, [setUser]);

  const logout = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        await callGraphQL(`mutation { signout }`);
      } catch {
        // Bỏ qua nếu token đã hết hạn
      }
    }
    localStorage.removeItem('token');
    setUser(null);
    showToast('Đã đăng xuất tài khoản', 'info');
  }, [setUser, showToast]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    let cancelled = false;
    (async () => {
      try {
        const data = await callGraphQL(`
          query {
            me {
              id
              name
              email
              rank
              roleName
            }
          }
        `);
        if (cancelled) return;
        if (data.me) {
          setUser(data.me);
        } else {
          localStorage.removeItem('token');
          setUser(null);
        }
      } catch {
        if (!cancelled) {
          localStorage.removeItem('token');
          setUser(null);
        }
      } finally {
        if (!cancelled) setLoadingUser(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [setUser]);

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        loadingUser,
        refreshUser,
        logout,
        theme,
        setTheme,
        toggleTheme,
        favorites,
        toggleFavorite,
        isFavorite,
        compareIds,
        toggleCompare,
        clearCompare,
        isCompared,
        recentIds,
        addRecentlyViewed,
        toasts,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

import { createContext, useCallback, useEffect, useState } from 'react';
import { callGraphQL } from '../api';

// eslint-disable-next-line react-refresh/only-export-components
export const AppContext = createContext();

const FAVORITES_KEY = 'cnweb_favorites_v1';
const COMPARE_KEY = 'cnweb_compare_v1';
const MAX_COMPARE = 3;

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

  const toggleFavorite = useCallback((id) => {
    const strId = String(id);
    setFavorites((prev) => {
      const next = prev.includes(strId) ? prev.filter((x) => x !== strId) : [...prev, strId];
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const isFavorite = useCallback((id) => favorites.includes(String(id)), [favorites]);

  const toggleCompare = useCallback((id) => {
    const strId = String(id);
    setCompareIds((prev) => {
      if (prev.includes(strId)) {
        const next = prev.filter((x) => x !== strId);
        localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
        return next;
      }
      if (prev.length >= MAX_COMPARE) {
        alert(`Chỉ có thể so sánh tối đa ${MAX_COMPARE} sản phẩm cùng lúc.`);
        return prev;
      }
      const next = [...prev, strId];
      localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const clearCompare = useCallback(() => {
    setCompareIds([]);
    localStorage.removeItem(COMPARE_KEY);
  }, []);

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
  }, [setUser]);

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
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

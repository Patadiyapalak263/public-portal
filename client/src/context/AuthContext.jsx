import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
} from '../api/axios';
import {
  getCurrentUserRequest,
  loginRequest,
  registerRequest,
} from '../api/authApi';
import { AuthContext } from './authContextInstance';

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    localStorage.removeItem(USER_STORAGE_KEY);
    return null;
  }
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [user, setUser] = useState(() => readStoredUser());
  const [isInitializing, setIsInitializing] = useState(() =>
    Boolean(localStorage.getItem(TOKEN_STORAGE_KEY))
  );

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const persistSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const verifySession = useCallback(async () => {
    const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!storedToken) {
      clearSession();
      setIsInitializing(false);
      return null;
    }

    try {
      const data = await getCurrentUserRequest();
      if (data?.user) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
        setToken(storedToken);
        setUser(data.user);
        return data.user;
      }
      clearSession();
      return null;
    } catch (error) {
      const status = error?.response?.status;
      if (status === 401 || status === 403) {
        clearSession();
      }
      throw error;
    } finally {
      setIsInitializing(false);
    }
  }, [clearSession]);

  useEffect(() => {
    const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!storedToken) {
      return;
    }

    let isMounted = true;

    getCurrentUserRequest()
      .then((data) => {
        if (!isMounted) return;
        if (data?.user) {
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
          setToken(storedToken);
          setUser(data.user);
        } else {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          localStorage.removeItem(USER_STORAGE_KEY);
          setToken(null);
          setUser(null);
        }
      })
      .catch((error) => {
        if (!isMounted) return;
        const status = error?.response?.status;
        if (status === 401 || status === 403) {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          localStorage.removeItem(USER_STORAGE_KEY);
          setToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsInitializing(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const register = useCallback(
    async (formData) => {
      const data = await registerRequest(formData);
      persistSession(data.token, data.user);
      return data;
    },
    [persistSession]
  );

  const login = useCallback(
    async (credentials) => {
      const data = await loginRequest(credentials);
      persistSession(data.token, data.user);
      return data;
    },
    [persistSession]
  );

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      isInitializing,
      register,
      login,
      logout,
      verifySession,
    }),
    [user, token, isInitializing, register, login, logout, verifySession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

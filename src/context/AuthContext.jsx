import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { registerAuthErrorHandlers, setAuthTokenMemory } from '../services/api/axiosClient';
import { authApi } from '../services/api/sahulatApi';

const AuthContext = createContext(undefined);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authNotice, setAuthNotice] = useState(null);
  const navigate = useNavigate();

  const clearAuthNotice = useCallback(() => setAuthNotice(null), []);

  useEffect(() => {
    registerAuthErrorHandlers({
      onUnauthorized: (msg) => {
        setToken(null);
        setUser(null);
        setAuthNotice(msg);
        navigate('/login', { replace: true });
      },
      onForbidden: (msg) => {
        setAuthNotice(msg);
      },
    });
  }, [navigate]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const session = await authApi.getSession();
        if (active && session.authenticated && session.token && session.user) {
          setAuthTokenMemory(session.token);
          setToken(session.token);
          setUser(session.user);
        }
      } catch {
        // Ignore initial unauthenticated session probe
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    setAuthNotice(null);
    const res = await authApi.login({ email, password });
    setAuthTokenMemory(res.token);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(async (payload) => {
    setAuthNotice(null);
    const res = await authApi.register(payload);
    setAuthTokenMemory(res.token);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Clear local memory regardless
    }
    setAuthTokenMemory(null);
    setToken(null);
    setUser(null);
    setAuthNotice(null);
    navigate('/');
  }, [navigate]);

  const refreshUser = useCallback(async () => {
    if (!token) return;
    try {
      const fresh = await authApi.getMe();
      setUser(fresh);
    } catch {
      // Handled by interceptor if 401
    }
  }, [token]);

  const updateWalletBalanceLocal = useCallback((newBalance) => {
    setUser((prev) => (prev ? { ...prev, walletBalance: newBalance } : prev));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        authNotice,
        clearAuthNotice,
        login,
        register,
        logout,
        refreshUser,
        updateWalletBalanceLocal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}

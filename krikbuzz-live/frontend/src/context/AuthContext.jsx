import { createContext, useCallback, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { getStoredToken } from '../services/api';

export const AuthContext = createContext(null);

const TOKEN_KEY = 'krikbuzz_token';
const USER_KEY = 'krikbuzz_user';

const clearStorage = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
};

const saveSession = (token, user, remember = true) => {
  clearStorage();
  const store = remember ? localStorage : sessionStorage;
  store.setItem(TOKEN_KEY, token);
  store.setItem(USER_KEY, JSON.stringify(user));
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => getStoredToken());
  const [loading, setLoading] = useState(Boolean(getStoredToken()));

  const logout = useCallback(async () => {
    try {
      if (getStoredToken()) {
        await authService.logout();
      }
    } catch {
      // Proceed with local session clear even if server is unreachable
    } finally {
      clearStorage();
      setToken(null);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const verifyToken = async () => {
      const storedToken = getStoredToken();
      if (!storedToken) {
        if (active) setLoading(false);
        return;
      }

      try {
        const data = await authService.getMe();
        if (active && data?.user) {
          setUser(data.user);
          const remember = Boolean(localStorage.getItem(TOKEN_KEY));
          saveSession(storedToken, data.user, remember);
        }
      } catch {
        if (active) {
          clearStorage();
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    verifyToken();
    return () => {
      active = false;
    };
  }, []);

  const signup = async ({ name, email, password, confirmPassword }) => {
    const data = await authService.signup({ name, email, password, confirmPassword });
    saveSession(data.token, data.user, true);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const login = async ({ email, password, remember = true }) => {
    const data = await authService.login({ email, password });
    saveSession(data.token, data.user, remember);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const loginWithGoogle = async (idToken) => {
    const data = await authService.googleLogin(idToken);
    saveSession(data.token, data.user, true);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const updateProfile = async (name) => {
    const data = await authService.updateProfile({ name });
    if (data?.user) {
      const remember = Boolean(localStorage.getItem(TOKEN_KEY));
      saveSession(token, data.user, remember);
      setUser(data.user);
    }
    return data?.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        signup,
        login,
        loginWithGoogle,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

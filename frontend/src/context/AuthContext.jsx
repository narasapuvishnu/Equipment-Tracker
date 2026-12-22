import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { STORAGE_KEYS } from '../utils/constants.js';
import { setUnauthorizedHandler } from '../services/api.js';
import {
  fetchCurrentUser,
  loginAccount,
  logoutAccount,
  registerAccount,
} from '../services/authService.js';
import { disconnectSocket } from '../services/socketService.js';

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_KEYS.TOKEN));
  const [user, setUser] = useState(() => readStoredUser());
  const [initializing, setInitializing] = useState(Boolean(localStorage.getItem(STORAGE_KEYS.TOKEN)));
  const [sessionMessage, setSessionMessage] = useState('');

  const clearSession = useCallback((message = '') => {
    disconnectSocket();
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
    setToken(null);
    setUser(null);
    if (message) {
      setSessionMessage(message);
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler((msg) => {
      clearSession(msg || 'Your session expired. Please sign in again.');
    });
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  useEffect(() => {
    let active = true;

    async function verifySession() {
      const storedToken = localStorage.getItem(STORAGE_KEYS.TOKEN);
      if (!storedToken) {
        if (active) setInitializing(false);
        return;
      }

      try {
        const profile = await fetchCurrentUser();
        if (active) {
          setUser(profile);
          localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(profile));
        }
      } catch {
        if (active) {
          clearSession('Session expired. Please sign in again.');
        }
      } finally {
        if (active) setInitializing(false);
      }
    }

    verifySession();
    return () => {
      active = false;
    };
  }, [clearSession]);

  const persistAuth = useCallback((data) => {
    localStorage.setItem(STORAGE_KEYS.TOKEN, data.token);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    setSessionMessage('');
  }, []);

  const login = useCallback(
    async (credentials) => {
      const data = await loginAccount(credentials);
      persistAuth(data);
      return data.user;
    },
    [persistAuth]
  );

  const register = useCallback(
    async (payload) => {
      const data = await registerAccount(payload);
      persistAuth(data);
      return data.user;
    },
    [persistAuth]
  );

  const logout = useCallback(async () => {
    try {
      await logoutAccount();
    } catch {
      // Ignore network errors on stateless logout
    } finally {
      clearSession('');
    }
  }, [clearSession]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        initializing,
        sessionMessage,
        clearSessionMessage: () => setSessionMessage(''),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}

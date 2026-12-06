import { useState, useCallback } from 'react';
import { ADMIN_CONFIG } from '../config/adminConfig';
import { AuthContext } from './useAuth';

function readStoredAdminSession() {
  try {
    const raw = sessionStorage.getItem(ADMIN_CONFIG.sessionStorageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      parsed.role === ADMIN_CONFIG.role &&
      parsed.username === ADMIN_CONFIG.username
    ) {
      return parsed;
    }
  } catch {
    // Ignore storage read/parse errors
  }
  return null;
}

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(() => readStoredAdminSession());

  const login = useCallback(async ({ username, password }) => {
    const trimmedUsername = (username || '').trim();
    if (
      trimmedUsername !== ADMIN_CONFIG.username ||
      password !== ADMIN_CONFIG.password
    ) {
      throw new Error('Invalid Admin ID or password.');
    }

    const sessionData = {
      username: ADMIN_CONFIG.username,
      displayName: ADMIN_CONFIG.displayName,
      role: ADMIN_CONFIG.role,
      loggedInAt: new Date().toISOString(),
    };

    try {
      sessionStorage.setItem(
        ADMIN_CONFIG.sessionStorageKey,
        JSON.stringify(sessionData)
      );
    } catch {
      // Fallback to in-memory session state if sessionStorage is unavailable
    }

    setAdmin(sessionData);
    return sessionData;
  }, []);

  const logout = useCallback(async () => {
    try {
      sessionStorage.removeItem(ADMIN_CONFIG.sessionStorageKey);
    } catch {
      // Ignore storage errors
    }
    setAdmin(null);
  }, []);

  const value = {
    admin,
    isAuthenticated: Boolean(admin && admin.role === ADMIN_CONFIG.role),
    isCheckingAuth: false,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

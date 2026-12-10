import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import i18n from '../i18n';
import {
  apiClient,
  ensureCsrfCookie,
  setAccessToken,
  registerSessionExpiredHandler,
  extractApiError,
} from '../api/client';

const AuthContext = createContext(null);

export function getDashboardPathForRole(role) {
  switch (role) {
    case 'ADMIN':
      return '/admin';
    case 'ARTISAN':
      return '/artisan';
    case 'SUPPLIER':
      return '/supplier';
    case 'CUSTOMER':
      return '/customer';
    default:
      return '/';
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    setAccessToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    registerSessionExpiredHandler(clearSession);
  }, [clearSession]);

  const syncUserLanguage = useCallback((userData) => {
    const pref = userData?.preferredLanguage;
    if (pref === 'en' || pref === 'ta') {
      if (i18n.language !== pref) {
        i18n.changeLanguage(pref);
      }
    }
  }, []);

  const restoreSession = useCallback(async () => {
    setLoading(true);
    try {
      await ensureCsrfCookie();
      const res = await apiClient.post('/auth/refresh');
      const data = res.data?.data;
      if (data?.accessToken && data?.user) {
        setAccessToken(data.accessToken);
        setUser(data.user);
        syncUserLanguage(data.user);
      } else {
        clearSession();
      }
    } catch {
      clearSession();
    } finally {
      setLoading(false);
    }
  }, [clearSession, syncUserLanguage]);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const applyAuthResponse = (res) => {
    const data = res.data?.data;
    if (!data?.accessToken || !data?.user) {
      throw new Error('Invalid authentication response from server.');
    }
    setAccessToken(data.accessToken);
    setUser(data.user);
    syncUserLanguage(data.user);
    return data.user;
  };

  const login = async ({ identifier, password, rememberMe = true }) => {
    const res = await apiClient.post('/auth/login', { identifier, password, rememberMe });
    return applyAuthResponse(res);
  };

  const registerArtisan = async (payload) => {
    const res = await apiClient.post('/auth/register/artisan', payload);
    return applyAuthResponse(res);
  };

  const registerSupplier = async (payload) => {
    const res = await apiClient.post('/auth/register/supplier', payload);
    return applyAuthResponse(res);
  };

  const registerCustomer = async (payload) => {
    const res = await apiClient.post('/auth/register/customer', payload);
    return applyAuthResponse(res);
  };

  const logout = async (onRedirect) => {
    try {
      await ensureCsrfCookie();
      await apiClient.post('/auth/logout');
    } catch {
      // Clear local session regardless
    } finally {
      setAccessToken(null);
      if (typeof onRedirect === 'function') {
        onRedirect();
        React.startTransition(() => {
          setUser(null);
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('kaivalam:logout'));
          }
        });
      } else {
        clearSession();
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('kaivalam:logout'));
        }
      }
    }
  };

  const updateLanguagePreference = useCallback((lang) => {
    if (lang !== 'en' && lang !== 'ta') return;
    setUser((prev) => (prev ? { ...prev, preferredLanguage: lang } : prev));
  }, []);

  const refreshMe = async () => {
    try {
      const res = await apiClient.get('/users/me');
      if (res.data?.data) {
        setUser(res.data.data);
        syncUserLanguage(res.data.data);
        return res.data.data;
      }
    } catch (err) {
      const info = extractApiError(err);
      if (info.status === 401) clearSession();
    }
    return null;
  };

  const updateProfile = async (payload) => {
    const res = await apiClient.patch('/users/me/profile', payload);
    const updatedUser = res.data?.data;
    if (!updatedUser) {
      throw new Error('Invalid profile update response from server.');
    }
    setUser(updatedUser);
    return updatedUser;
  };

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    registerArtisan,
    registerSupplier,
    registerCustomer,
    logout,
    updateLanguagePreference,
    updateProfile,
    refreshMe,
    getDashboardPathForRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}


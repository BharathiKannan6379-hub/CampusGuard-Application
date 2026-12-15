import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = sessionStorage.getItem('cg_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => sessionStorage.getItem('cg_token'));
  const [loading, setLoading] = useState(Boolean(sessionStorage.getItem('cg_token')));

  useEffect(() => {
    const verifySession = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get('/auth/me');
        setUser(res.data);
        sessionStorage.setItem('cg_user', JSON.stringify(res.data));
      } catch {
        sessionStorage.removeItem('cg_token');
        sessionStorage.removeItem('cg_user');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    verifySession();
  }, [token]);

  const saveSession = (authData) => {
    sessionStorage.setItem('cg_token', authData.token);
    sessionStorage.setItem('cg_user', JSON.stringify(authData.user));
    setToken(authData.token);
    setUser(authData.user);
  };

  const login = async (credentials) => {
    const res = await api.post('/auth/login', credentials);
    saveSession(res.data);
    return res.data.user;
  };

  const registerStudent = async (payload) => {
    const res = await api.post('/auth/register', payload);
    saveSession(res.data);
    return res.data.user;
  };

  const logout = () => {
    sessionStorage.removeItem('cg_token');
    sessionStorage.removeItem('cg_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, registerStudent, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

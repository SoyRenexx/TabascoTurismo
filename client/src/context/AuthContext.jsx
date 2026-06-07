import React, { createContext, useState, useEffect, useContext } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Verificar si hay sesión activa al cargar
  const verifySession = async () => {
    try {
      setLoading(true);
      const data = await api.get('/auth/me');
      if (data.status === 'success' && data.user) {
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch (err) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    verifySession();
  }, []);

  // Iniciar sesión
  const login = async (email, password) => {
    setError(null);
    try {
      const data = await api.post('/auth/login', { email, password });
      if (data.status === 'success' && data.user) {
        setUser(data.user);
        return data.user;
      }
    } catch (err) {
      setError(err.message || 'Error al iniciar sesión.');
      throw err;
    }
  };

  // Registrarse
  const register = async (nombre, email, password) => {
    setError(null);
    try {
      const data = await api.post('/auth/register', { nombre, email, password });
      if (data.status === 'success' && data.user) {
        setUser(data.user);
        return data.user;
      }
    } catch (err) {
      setError(err.message || 'Error al registrarse.');
      throw err;
    }
  };

  // Cerrar sesión
  const logout = async () => {
    try {
      await api.post('/auth/logout');
      setUser(null);
    } catch (err) {
      console.error('Error al cerrar sesión:', err);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, login, register, logout, verifySession }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser utilizado dentro de un AuthProvider');
  }
  return context;
};

import React, { createContext, useContext, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [token, setToken] = useState(() => localStorage.getItem('token') || null);

    const login = async (email, motDePasse) => {
    // Send motdepasse to match the backend's LoginRequest DTO
    const response = await api.post('/auth/login', { email, motDePasse: motDePasse });
    const data = response.data;

    // Attempt to extract token and user from response
    // Fallbacks provided in case the token/user data is nested or flat
    const responseToken = data.token;
    const userData = data.user || {
      id: data.id,
      nom: data.nom,
      prenom: data.prenom,
      email: data.email,
      role: data.role,
      filiere: data.filiere || null,
      semestre: data.semestre || null,
    };

    localStorage.setItem('token', responseToken);
    localStorage.setItem('user', JSON.stringify(userData));

    setToken(responseToken);
    setUser(userData);

    return userData;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

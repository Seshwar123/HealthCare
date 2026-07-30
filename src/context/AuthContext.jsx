import React, { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("healthcare_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem("healthcare_token") || null);

  const login = (userData, authToken = "demo-catalyst-jwt-session-token") => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem("healthcare_user", JSON.stringify(userData));
    localStorage.setItem("healthcare_token", authToken);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("healthcare_user");
    localStorage.removeItem("healthcare_token");
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

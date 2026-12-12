import React, { createContext, useContext, useState } from "react";
import { api, getStoredSession, saveSession } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const initial = getStoredSession();
  const [user, setUser] = useState(initial.user);
  const [token, setToken] = useState(initial.token);

  async function login(credentials) {
    const res = await api.login(credentials);
    setUser(res.user);
    setToken(res.token);
    return res;
  }

  async function register(payload) {
    const res = await api.register(payload);
    setUser(res.user);
    setToken(res.token);
    return res;
  }

  function logout() {
    saveSession(null, null);
    setUser(null);
    setToken(null);
  }

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

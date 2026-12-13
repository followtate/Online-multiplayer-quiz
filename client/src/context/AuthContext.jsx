import { createContext, useContext, useState } from "react";
import * as storage from "../lib/storage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = storage.getCurrentUser();
    if (stored) return stored;

    // автологин демо-пользователя при первом открытии
    const demo = storage.findUser("demo@example.com");
    if (demo) {
      const safe = { name: demo.name, email: demo.email };
      storage.setCurrentUser(safe);
      return safe;
    }
    return null;
  });

  const login = (email, password) => {
    const found = storage.findUser(email);
    if (!found || found.password !== password) {
      throw new Error("Неверный email или пароль");
    }
    const safe = { name: found.name, email: found.email };
    storage.setCurrentUser(safe);
    setUser(safe);
  };

  const register = (name, email, password) => {
    if (storage.findUser(email)) {
      throw new Error("Пользователь с таким email уже существует");
    }
    storage.saveUser({ name, email, password });
    const safe = { name, email };
    storage.setCurrentUser(safe);
    setUser(safe);
  };

  const logout = () => {
    storage.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
}

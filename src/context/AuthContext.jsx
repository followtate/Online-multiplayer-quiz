import { createContext, useContext, useState } from "react";
import * as storage from "../lib/storage";
import { makePassword, verifyPassword } from "../lib/password";
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(storage.getCurrentUser);
  function startSession(account) {
    const safe = storage.safeUser(account);
    storage.setCurrentUser(safe);
    setUser(safe);
  }
  async function login(email, password) {
    const found = storage.findUser(email);
    if (!found || !(await verifyPassword(found, password))) throw new Error("Неверный email или пароль");
    const account = found.passwordHash ? found : storage.updateUser(found.email, await makePassword(password));
    startSession(account);
  }
  async function register(name, email, password) {
    name = name.trim(); email = storage.normalizeEmail(email);
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 6) throw new Error("Проверьте имя, email и пароль (от 6 символов)");
    if (storage.findUser(email)) throw new Error("Пользователь с таким email уже существует");
    const account = {name, email, role: "user", ...await makePassword(password)};
    storage.saveUser(account); startSession(account);
  }
  function logout() { storage.logout(); setUser(null); }
  function updateProfile(changes) {
    if (!user) throw new Error("Войдите в аккаунт");
    const allowed = {};
    if (typeof changes.name === "string" && changes.name.trim()) allowed.name = changes.name.trim();
    if (typeof changes.avatar === "string") allowed.avatar = changes.avatar;
    startSession(storage.updateUser(user.email, allowed));
  }
  return <AuthContext.Provider value={{user, login, register, logout, updateProfile}}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
}

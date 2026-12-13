import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [confirm, setConfirm] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (password !== confirm) throw new Error("Пароли не совпадают");
      await register(name, email, password);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally { setBusy(false); }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="glass card glass-lg"
      style={{ maxWidth: 400, margin: "60px auto" }}
    >
      <h1 className="text-xl font-bold mb-2">Регистрация</h1>
      {error && <div className="error-box mb-2">{error}</div>}
      <div className="flex flex-col gap-2">
        <input
          className="input"
          placeholder="Имя"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          className="input"
          type="email"
          autoComplete="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          className="input"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          placeholder="Пароль"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
        />
        <label className="flex items-center gap-1"><input type="checkbox" checked={showPassword} onChange={e => setShowPassword(e.target.checked)} /> Показать пароль</label>
        <input className="input" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="Повторите пароль" value={confirm} onChange={e => setConfirm(e.target.value)} required minLength={6} />
      </div>
      <button disabled={busy} className="btn btn-primary mt-2" style={{ width: "100%" }}>
        Создать аккаунт
      </button>
      <p className="text-sm text-center mt-2">
        Уже есть аккаунт?{" "}
        <Link to="/login" style={{ color: "#a29bfe" }}>
          Войти
        </Link>
      </p>
    </form>
  );
}

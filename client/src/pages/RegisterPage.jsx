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
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register(name, email, password);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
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
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          className="input"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          className="input"
          type="password"
          placeholder="Пароль"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
        />
      </div>
      <button
        className="btn btn-primary mt-2"
        style={{ width: "100%" }}
        disabled={submitting}
      >
        {submitting ? "Создание..." : "Создать аккаунт"}
      </button>
      <p className="text-sm text-center mt-2">
        Уже есть аккаунт?{" "}
        <Link to="/login" style={{ color: "#6c5ce7" }}>
          Войти
        </Link>
      </p>
    </form>
  );
}

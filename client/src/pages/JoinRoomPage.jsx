import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";

export default function JoinRoomPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (authLoading)
    return <div className="glass card text-center">Загрузка...</div>;
  if (!user)
    return (
      <div className="glass card text-center">
        <p className="font-bold">Войди, чтобы подключиться к комнате</p>
        <button
          className="btn btn-primary mt-2"
          onClick={() => navigate("/login")}
        >
          Войти
        </button>
      </div>
    );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const data = await api.roomJoin({ code: code.trim().toUpperCase() });
      navigate(`/rooms/${data.code}`);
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
      <h1 className="text-xl font-bold mb-2">Войти в комнату</h1>
      {error && <div className="error-box mb-2">{error}</div>}

      <input
        className="input mb-2"
        placeholder="Код комнаты (например, AB12CD)"
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
        maxLength={8}
        required
      />

      <button
        className="btn btn-primary"
        style={{ width: "100%" }}
        disabled={submitting}
      >
        {submitting ? "Подключаемся..." : "Войти"}
      </button>

      <p className="text-sm text-center mt-2">
        Хочешь создать свою?{" "}
        <button
          type="button"
          className="btn"
          style={{ padding: "4px 10px", fontSize: 14 }}
          onClick={() => navigate("/rooms/new")}
        >
          Создать комнату
        </button>
      </p>
    </form>
  );
}

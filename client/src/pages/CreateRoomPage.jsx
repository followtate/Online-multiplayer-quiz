import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";

export default function CreateRoomPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [quizzes, setQuizzes] = useState([]);
  const [quizId, setQuizId] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;
    api
      .quizzes()
      .then((data) => {
        if (mounted) {
          setQuizzes(data);
          if (data[0]) setQuizId(data[0].id);
        }
      })
      .catch((err) => mounted && setError(err.message));
    return () => {
      mounted = false;
    };
  }, []);

  if (authLoading)
    return <div className="glass card text-center">Загрузка...</div>;
  if (!user)
    return (
      <div className="glass card text-center">
        <p className="font-bold">Войди, чтобы создать комнату</p>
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
    if (!quizId) return;
    setError("");
    setSubmitting(true);
    try {
      const data = await api.roomCreate({ quizId });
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
      style={{ maxWidth: 500, margin: "40px auto" }}
    >
      <h1 className="text-xl font-bold mb-2">Создать комнату</h1>
      {error && <div className="error-box mb-2">{error}</div>}

      <label className="text-sm text-secondary">Выбери квиз</label>
      <select
        className="input mb-2"
        value={quizId}
        onChange={(e) => setQuizId(e.target.value)}
      >
        {quizzes.map((q) => (
          <option key={q.id} value={q.id}>
            {q.title} ({q.question_count} вопр.)
          </option>
        ))}
      </select>

      <button
        className="btn btn-primary"
        style={{ width: "100%" }}
        disabled={submitting || !quizId}
      >
        {submitting ? "Создаём..." : "Создать комнату"}
      </button>
    </form>
  );
}

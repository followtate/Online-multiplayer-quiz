import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";

export default function HomePage() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    api
      .quizzes()
      .then((data) => {
        if (mounted) setQuizzes(data);
      })
      .catch((err) => {
        if (mounted) setError(err.message);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="flex flex-col gap-3">
      <section
        className="glass card text-center"
        style={{ padding: "60px 40px" }}
      >
        <h1 className="text-2xl font-bold">Проверь свои знания</h1>
        <p className="text-secondary mt-1">
          Выбирай квиз и отвечай на вопросы. Результат сохраняется в профиле.
        </p>
        <div className="flex gap-2 mt-3" style={{ justifyContent: "center" }}>
          <Link to="/quizzes" className="btn btn-primary">
            К квизам
          </Link>
          <Link to="/rooms/join" className="btn">
            Войти в комнату
          </Link>
        </div>
      </section>

      <h2 className="text-lg font-bold">Популярное</h2>

      {loading && <div className="glass card text-center">Загрузка...</div>}
      {error && <div className="error-box">{error}</div>}

      {!loading &&
        !error &&
        quizzes.slice(0, 6).map((quiz) => (
          <Link
            key={quiz.id}
            to={`/quizzes/${quiz.id}`}
            className="glass card"
            style={{ textDecoration: "none" }}
          >
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold">{quiz.title}</h3>
              <span className="text-sm text-secondary">{quiz.icon}</span>
            </div>
            <p className="text-secondary text-sm mt-1">{quiz.description}</p>
            <span className="text-sm mt-2" style={{ display: "inline-block" }}>
              {quiz.question_count} вопросов →
            </span>
          </Link>
        ))}
    </div>
  );
}

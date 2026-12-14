import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../lib/api";

export default function QuizDetailPage() {
  const { id } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError("");
    api
      .quiz(id)
      .then((data) => {
        if (mounted) setQuiz(data);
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
  }, [id]);

  if (loading) return <div className="glass card text-center">Загрузка...</div>;
  if (error) return <div className="error-box">{error}</div>;
  if (!quiz) return <div className="error-box">Квиз не найден</div>;

  const questionCount = quiz.questions?.length || 0;
  const answerCount = quiz.questions?.[0]?.options?.length || 0;
  const timePerQuestion = quiz.time_per_question ?? 15;

  return (
    <div
      className="glass card glass-lg"
      style={{ maxWidth: 700, margin: "0 auto" }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="badge">{quiz.category || "Без категории"}</span>
        <span className="badge">{quiz.difficulty || "Не указана"}</span>
      </div>

      <div className="text-4xl mt-4 mb-3">{quiz.icon || "📝"}</div>

      <h1 className="text-2xl font-bold">{quiz.title}</h1>
      <p className="text-secondary mt-2">{quiz.description}</p>

      <div className="grid grid-cols-3 gap-3 mt-5">
        <div className="glass card">
          <div className="text-xl font-bold">{questionCount}</div>
          <p className="text-secondary text-sm">Вопросов</p>
        </div>
        <div className="glass card">
          <div className="text-xl font-bold">
            {quiz.duration || "—"}
            {quiz.duration ? " мин" : ""}
          </div>
          <p className="text-secondary text-sm">Время</p>
        </div>
        <div className="glass card">
          <div className="text-xl font-bold">{timePerQuestion} с</div>
          <p className="text-secondary text-sm">На вопрос</p>
        </div>
      </div>

      {quiz.tags?.length > 0 && (
        <div className="mt-5">
          <h3 className="font-semibold mb-2">Темы квиза</h3>
          <div className="flex flex-wrap gap-2">
            {quiz.tags.map((tag) => (
              <span className="badge" key={tag}>
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="glass card mt-5">
        <h3 className="font-semibold">Готов проверить свои знания?</h3>
        <p className="text-secondary text-sm mt-1">
          Ответь на вопросы и узнай свой результат.
        </p>
        <Link
          to={`/quizzes/${id}/play`}
          className="btn btn-primary mt-3"
          style={{ display: "block", textAlign: "center" }}
        >
          Начать тест →
        </Link>
      </div>
    </div>
  );
}

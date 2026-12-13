import { Link, useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getQuizzes, deleteQuiz } from "../lib/storage";

export default function QuizDetailPage() {
  const quizzes = getQuizzes();
  const {user} = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const quiz = quizzes.find((q) => q.id === id);

  if (!quiz) {
    return <div className="error-box">Квиз не найден</div>;
  }

  const questionCount = quiz.questions.length;
  const answerCount = quiz.questions[0]?.options.length || 0;

  return (
    <div
      className="glass card glass-lg"
      style={{ maxWidth: 700, margin: "0 auto" }}
    >
      {/* Категория и сложность */}
      <div className="flex items-center justify-between gap-2">
        <span className="badge">{quiz.category}</span>
        <span className="badge">{quiz.difficulty || "Не указана"}</span>
      </div>

      {/* Иконка */}
      <div className="text-4xl mt-4 mb-3">{quiz.icon || "📝"}</div>

      {/* Заголовок */}
      <h1 className="text-2xl font-bold">{quiz.title}</h1>

      <p className="text-secondary mt-2">{quiz.description}</p>

      {/* Характеристики */}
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
          <div className="text-xl font-bold">{answerCount}</div>
          <p className="text-secondary text-sm">Вариантов</p>
        </div>
      </div>

      {/* Темы */}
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

      {user?.role === "admin" && <button className="btn btn-danger mt-3" onClick={() => { if (window.confirm(`Удалить «${quiz.title}»?`)) { try { deleteQuiz(quiz.id); navigate("/quizzes"); } catch(e) { alert(e.message); } } }}>Удалить квиз</button>}
      {/* Кнопка */}
      <div className="glass card mt-5">
        <h3 className="font-semibold">Готов проверить свои знания?</h3>

        <p className="text-secondary text-sm mt-1">
          Ответь на вопросы и узнай свой результат.
        </p>

        <Link
          to={`/quizzes/${id}/play`}
          className="btn btn-primary mt-3"
          style={{
            display: "block",
            textAlign: "center",
          }}
        >
          Начать тест →
        </Link>
      </div>
    </div>
  );
}

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getQuizzes, deleteQuiz } from "../lib/storage";

export default function QuizzesPage() {
  const {user} = useAuth();
  const [quizzes, setQuizzes] = useState(getQuizzes);
  function remove(quiz) {
    if (!window.confirm(`Удалить «${quiz.title}»?`)) return;
    try { deleteQuiz(quiz.id); setQuizzes(getQuizzes()); setSelectedCategory("Все"); } catch (e) { alert(e.message); }
  }
  const [selectedCategory, setSelectedCategory] = useState("Все");
  const [query, setQuery] = useState("");

  // уникальные категории из данных
  const categories = useMemo(() => {
    const set = new Set(quizzes.map((q) => q.category).filter(Boolean));
    return ["Все", ...Array.from(set)];
  }, [quizzes]);

  // фильтрация
  const filtered = useMemo(() => {
    return quizzes.filter((q) => {
      const matchesCategory =
        selectedCategory === "Все" || q.category === selectedCategory;
      const matchesQuery = q.title
        .toLowerCase()
        .includes(query.toLowerCase().trim());
      return matchesCategory && matchesQuery;
    });
  }, [selectedCategory, query, quizzes]);

  return (
    <div>
      <div className="flex justify-between items-center mb-2"><h1 className="text-2xl font-bold">Все квизы</h1>{user && <Link className="btn btn-primary" to="/quizzes/create">+ Создать</Link>}</div>

      {/* Поиск + фильтры */}
      <div className="glass card mb-2">
        <input
          className="input"
          type="text"
          placeholder="Поиск по названию..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="flex gap-1 mt-2" style={{ flexWrap: "wrap" }}>
          {categories.map((cat) => (
            <button
              key={cat}
              className={`btn ${selectedCategory === cat ? "btn-primary" : ""}`}
              style={{ padding: "8px 16px", fontSize: 14 }}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Счётчик */}
      <p className="text-sm text-secondary mb-2">
        Найдено: {filtered.length} из {quizzes.length}
      </p>

      {/* Сетка квизов */}
      {filtered.length === 0 ? (
        <div className="glass card text-center">
          <p className="text-secondary">
            Ничего не найдено. Попробуй другой запрос.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {filtered.map((quiz) => (
            <article key={quiz.id} className="glass card">
            <Link
              to={`/quizzes/${quiz.id}`}
              className="quiz-link"
              style={{ textDecoration: "none" }}
            >
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold">{quiz.title}</h3>
                <span className="text-sm text-secondary">{quiz.category}</span>
              </div>
              <p className="text-secondary text-sm mt-1">{quiz.description}</p>
              <span
                className="text-sm mt-2"
                style={{ display: "inline-block" }}
              >
                {quiz.questions.length} вопросов
              </span>
            </Link>
            {user?.role === "admin" && <button className="btn btn-danger mt-2" onClick={() => remove(quiz)}>Удалить квиз</button>}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

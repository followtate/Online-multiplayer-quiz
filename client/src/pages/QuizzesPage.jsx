import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";

export default function QuizzesPage() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Все");
  const [query, setQuery] = useState("");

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

  const categories = useMemo(() => {
    const set = new Set(quizzes.map((q) => q.category).filter(Boolean));
    return ["Все", ...Array.from(set)];
  }, [quizzes]);

  const filtered = useMemo(() => {
    return quizzes.filter((q) => {
      const matchesCategory =
        selectedCategory === "Все" || q.category === selectedCategory;
      const matchesQuery = (q.title || "")
        .toLowerCase()
        .includes(query.toLowerCase().trim());
      return matchesCategory && matchesQuery;
    });
  }, [quizzes, selectedCategory, query]);

  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <h1 className="text-2xl font-bold">Все квизы</h1>
        <Link to="/quizzes/new" className="btn btn-primary">
          + Создать квиз
        </Link>
      </div>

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

      {loading && <div className="glass card text-center">Загрузка...</div>}
      {error && <div className="error-box">{error}</div>}

      {!loading && !error && (
        <>
          <p className="text-sm text-secondary mb-2">
            Найдено: {filtered.length} из {quizzes.length}
          </p>

          {filtered.length === 0 ? (
            <div className="glass card text-center">
              <p className="text-secondary">
                Ничего не найдено. Попробуй другой запрос.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {filtered.map((quiz) => (
                <Link
                  key={quiz.id}
                  to={`/quizzes/${quiz.id}`}
                  className="glass card"
                  style={{ textDecoration: "none" }}
                >
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-bold">{quiz.title}</h3>
                    <span className="text-sm text-secondary">
                      {quiz.category}
                    </span>
                  </div>
                  <p className="text-secondary text-sm mt-1">
                    {quiz.description}
                  </p>
                  <span
                    className="text-sm mt-2"
                    style={{ display: "inline-block" }}
                  >
                    {quiz.question_count} вопросов
                  </span>
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

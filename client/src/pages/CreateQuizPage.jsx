import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";

const MIN_TIME = 1;
const MAX_TIME = 300;
const DEFAULT_TIME = 15;

const makeOption = () => ({ id: crypto.randomUUID(), text: "" });
const makeQuestion = () => ({
  id: crypto.randomUUID(),
  text: "",
  options: [makeOption(), makeOption(), makeOption(), makeOption()],
  correctIndex: 0,
});

const clampTime = (v) => {
  const n = Number(v);
  if (Number.isNaN(n)) return DEFAULT_TIME;
  return Math.min(MAX_TIME, Math.max(MIN_TIME, Math.round(n)));
};

export default function CreateQuizPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Frontend");
  const [difficulty, setDifficulty] = useState("Начальный");
  const [timePerQuestion, setTimePerQuestion] = useState(DEFAULT_TIME);
  const [questions, setQuestions] = useState([makeQuestion()]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (authLoading)
    return <div className="glass card text-center">Загрузка...</div>;
  if (!user) {
    return (
      <div className="glass card text-center">
        <p className="font-bold">Нужно войти, чтобы создавать квизы</p>
        <button
          className="btn btn-primary mt-2"
          onClick={() => navigate("/login")}
        >
          Войти
        </button>
      </div>
    );
  }

  const updateQuestion = (qi, patch) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === qi ? { ...q, ...patch } : q)),
    );
  };

  const updateOption = (qi, oi, text) => {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qi
          ? {
              ...q,
              options: q.options.map((o, j) => (j === oi ? { ...o, text } : o)),
            }
          : q,
      ),
    );
  };

  const addQuestion = () => setQuestions((prev) => [...prev, makeQuestion()]);

  const removeQuestion = (qi) =>
    setQuestions((prev) => prev.filter((_, i) => i !== qi));

  const validate = () => {
    if (!title.trim()) return "Укажи название квиза";
    if (questions.length === 0) return "Добавь хотя бы один вопрос";
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.text.trim()) return `Вопрос ${i + 1}: пустой текст`;
      if (q.options.some((o) => !o.text.trim()))
        return `Вопрос ${i + 1}: все варианты должны быть заполнены`;
    }
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validate();
    if (v) {
      setError(v);
      return;
    }
    setError("");
    setSubmitting(true);

    const payload = {
      title: title.trim(),
      description: description.trim(),
      category,
      difficulty,
      timePerQuestion: clampTime(timePerQuestion),
      questions: questions.map((q) => ({
        text: q.text.trim(),
        options: q.options.map((o, i) => ({
          text: o.text.trim(),
          isCorrect: i === q.correctIndex,
        })),
      })),
    };

    try {
      const data = await api.createQuiz(payload);
      navigate(`/quizzes/${data.id}`);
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
      style={{ maxWidth: 800, margin: "0 auto" }}
    >
      <h1 className="text-xl font-bold mb-2">Создать квиз</h1>

      {error && <div className="error-box mb-2">{error}</div>}

      <div className="flex flex-col gap-2">
        <input
          className="input"
          placeholder="Название"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <input
          className="input"
          placeholder="Описание"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <div className="flex gap-2">
          <input
            className="input"
            placeholder="Категория"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
          <input
            className="input"
            placeholder="Сложность"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
          />
        </div>

        <label className="text-sm text-secondary">
          Время на вопрос (сек, {MIN_TIME}–{MAX_TIME})
        </label>
        <input
          className="input"
          type="number"
          min={MIN_TIME}
          max={MAX_TIME}
          value={timePerQuestion}
          onChange={(e) => setTimePerQuestion(e.target.value)}
          onBlur={(e) => setTimePerQuestion(clampTime(e.target.value))}
          required
        />
      </div>

      <h2 className="text-lg font-bold mt-3 mb-2">Вопросы</h2>

      <div className="flex flex-col gap-3">
        {questions.map((q, qi) => (
          <div key={q.id} className="glass card">
            <div className="flex justify-between items-center mb-2">
              <p className="font-bold">Вопрос {qi + 1}</p>
              {questions.length > 1 && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => removeQuestion(qi)}
                >
                  Удалить
                </button>
              )}
            </div>

            <input
              className="input mb-2"
              placeholder="Текст вопроса"
              value={q.text}
              onChange={(e) => updateQuestion(qi, { text: e.target.value })}
              required
            />

            <p className="text-sm text-secondary mb-1">
              Варианты (отметь правильный радиокнопкой):
            </p>

            <div className="flex flex-col gap-1">
              {q.options.map((o, oi) => (
                <div key={o.id} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name={`correct-${q.id}`}
                    checked={q.correctIndex === oi}
                    onChange={() => updateQuestion(qi, { correctIndex: oi })}
                  />
                  <input
                    className="input"
                    placeholder={`Вариант ${oi + 1}`}
                    value={o.text}
                    onChange={(e) => updateOption(qi, oi, e.target.value)}
                    required
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <button type="button" className="btn mt-2" onClick={addQuestion}>
        + Добавить вопрос
      </button>

      <button
        className="btn btn-primary mt-3"
        style={{ width: "100%" }}
        disabled={submitting}
      >
        {submitting ? "Сохраняем..." : "Сохранить квиз"}
      </button>
    </form>
  );
}

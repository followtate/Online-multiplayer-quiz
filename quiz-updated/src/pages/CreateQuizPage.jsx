import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { createQuiz } from "../lib/storage";

const newQuestion = () => ({
  id: crypto.randomUUID(), text: "", image: "", correct: 0,
  options: ["", "", "", ""],
});

export default function CreateQuizPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Frontend");
  const [difficulty, setDifficulty] = useState("Начальный");
  const [duration, setDuration] = useState(5);
  const [questions, setQuestions] = useState(() => [newQuestion()]);
  const [error, setError] = useState("");
  const [loadingImages, setLoadingImages] = useState(0);
  if (!user) return <Navigate to="/login" replace />;

  function update(id, changes) {
    setQuestions(prev => prev.map(q => q.id === id ? {...q, ...changes} : q));
  }
  async function upload(id, file) {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type) || file.size > 2 * 1024 * 1024) {
      setError("Выберите PNG, JPEG, WebP или GIF размером до 2 МБ");
      return;
    }
    setError("");
    setLoadingImages(n => n + 1);
    try {
      const image = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Не удалось прочитать изображение"));
        reader.readAsDataURL(file);
      });
      update(id, {image});
    } catch (e) { setError(e.message); }
    finally { setLoadingImages(n => n - 1); }
  }
  function submit(e) {
    e.preventDefault();
    setError("");
    try {
      const quiz = createQuiz({
        title: title.trim(), description: description.trim(), category: category.trim(),
        difficulty, duration: Number(duration), icon: "📝", tags: [category.trim()],
        questions: questions.map(q => ({id: q.id, text: q.text.trim(), image: q.image,
          options: q.options.map((text, i) => ({id: String(i), text: text.trim(), isCorrect: i === q.correct}))})),
      });
      navigate(`/quizzes/${quiz.id}`);
    } catch (e) {
      setError(e.name === "QuotaExceededError" ? "Хранилище браузера заполнено. Уменьшите изображения." : e.message);
    }
  }
  return (
    <form className="glass card editor" onSubmit={submit}>
      <h1 className="text-2xl font-bold mb-2">Создание квиза</h1>
      {error && <div className="error-box mb-2" role="alert">{error}</div>}
      <label>Название<input className="input" value={title} onChange={e => setTitle(e.target.value)} required maxLength={120} /></label>
      <label>Описание<textarea className="input" value={description} onChange={e => setDescription(e.target.value)} required maxLength={1000} rows={3} /></label>
      <label>Категория<input className="input" value={category} onChange={e => setCategory(e.target.value)} required maxLength={60} /></label>
      <label>Сложность<select className="input" value={difficulty} onChange={e => setDifficulty(e.target.value)}>{["Начальный", "Средний", "Продвинутый"].map(d => <option key={d}>{d}</option>)}</select></label>
      <label>Время (мин)<input className="input" type="number" min="1" max="120" value={duration} onChange={e => setDuration(e.target.value)} required /></label>
      {questions.map((q, index) => (
        <section key={q.id} className="question-editor">
          <div className="flex justify-between items-center gap-2 mb-2">
            <h2 className="text-lg font-bold">Вопрос {index + 1}</h2>
            <button type="button" className="btn btn-danger" disabled={questions.length === 1 || loadingImages > 0} onClick={() => setQuestions(prev => prev.filter(x => x.id !== q.id))}>Удалить</button>
          </div>
          <label>Текст вопроса<textarea className="input" rows={2} value={q.text} onChange={e => update(q.id, {text: e.target.value})} required maxLength={1000} /></label>
          <label>Изображение (необязательно)<input className="input" type="file" accept="image/png,image/jpeg,image/webp,image/gif" disabled={loadingImages > 0} onChange={e => { upload(q.id, e.target.files?.[0]); e.target.value = ""; }} /></label>
          {q.image && <div><img className="question-image" src={q.image} alt="Предпросмотр" /><button type="button" className="btn mt-1" onClick={() => update(q.id, {image: ""})}>Убрать картинку</button></div>}
          <p className="text-sm text-secondary mt-2">Отметьте один правильный вариант:</p>
          {q.options.map((text, i) => <label key={i} className="flex items-center gap-1 mt-1"><input type="radio" name={`correct-${q.id}`} checked={q.correct === i} onChange={() => update(q.id, {correct: i})} aria-label={`Вариант ${i + 1} правильный`} /><input className="input" placeholder={`Ответ ${i + 1}`} required value={text} maxLength={500} onChange={e => update(q.id, {options: q.options.map((x, j) => j === i ? e.target.value : x)})} /></label>)}
        </section>
      ))}
      <button type="button" className="btn" disabled={questions.length >= 50} onClick={() => setQuestions(prev => [...prev, newQuestion()])}>+ Добавить вопрос</button>
      <button type="submit" className="btn btn-primary" disabled={loadingImages > 0}>{loadingImages ? "Загрузка изображения…" : "Опубликовать квиз"}</button>
    </form>
  );
}

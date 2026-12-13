import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getQuizzes } from "../lib/storage";
import { useAuth } from "../context/AuthContext";
import { saveAttempt } from "../lib/storage";

export default function QuizPlayPage() {
  const { id } = useParams();
  return <QuizSession key={id} id={id} />;
}
function QuizSession({id}) {
  const quizzes = getQuizzes();
  const quiz = quizzes.find((q) => q.id === id);
  const { user } = useAuth();
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);

  if (!quiz) return <div className="error-box">Квиз не найден</div>;

  const questions = quiz.questions;
  const question = questions[current];
  const total = questions.length;

  const answered = Object.prototype.hasOwnProperty.call(answers, question.id);
  const selectOption = (optionId) => {
    setAnswers(prev => Object.prototype.hasOwnProperty.call(prev, question.id) ? prev : {...prev, [question.id]: optionId});
  };

  const handleNext = () => {
    if (!answered || result) return;
    if (current + 1 < total) {
      setCurrent(current + 1);
      return;
    }
    let score = 0;
    let maxScore = 0;
    const breakdown = questions.map((q) => {
      maxScore += 1;
      const selected = answers[q.id];
      const correct = q.options.find((o) => o.isCorrect)?.id;
      const isCorrect = selected === correct;
      if (isCorrect) score += 1;
      return {
        questionId: q.id,
        selectedOptionId: selected,
        correctOptionId: correct,
        isCorrect,
      };
    });
    if (user) {
      try { saveAttempt({
        id: crypto.randomUUID(),
        userEmail: user.email,
        quizId: quiz.id,
        quizTitle: quiz.title,
        score,
        maxScore,
        createdAt: new Date().toISOString(),
      }); } catch(e) { alert("Не удалось сохранить результат: " + e.message); }
    }
    setResult({ score, maxScore, breakdown });
  };

  if (result) {
    return (
      <div
        className="glass card glass-lg text-center"
        style={{ maxWidth: 600, margin: "0 auto" }}
      >
        <h2 className="text-2xl font-bold">Результат</h2>
        <p className="text-xl mt-2">
          {result.score} / {result.maxScore}
        </p>
        <p className="text-secondary mt-1">
          Правильных: {result.breakdown.filter((b) => b.isCorrect).length} из{" "}
          {total}
        </p>
        <div className="mt-3 flex gap-2" style={{ justifyContent: "center" }}>
          <Link to="/quizzes" className="btn">
            К квизам
          </Link>
          {user && (
            <Link to="/profile" className="btn btn-primary">
              В профиль
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className="glass card glass-lg"
      style={{ maxWidth: 700, margin: "0 auto" }}
    >
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm text-secondary">
          Вопрос {current + 1} из {total}
        </span>
        <span className="text-sm text-secondary">{quiz.title}</span>
      </div>
      <div className="progress-track mb-2">
        <div
          className="progress-fill"
          style={{ width: `${((current + 1) / total) * 100}%` }}
        />
      </div>
      <h2 className="text-lg font-bold mb-2">{question.text}</h2>
      {question.image && <img className="question-image mb-2" src={question.image} alt="Иллюстрация к вопросу" />}
      <div className="flex flex-col gap-1">
        {question.options.map((opt) => (
          <button
            key={opt.id}
            className={`option-btn ${answered && opt.isCorrect ? "correct" : answered && answers[question.id] === opt.id ? "incorrect" : ""}`}
            disabled={answered}
            onClick={() => selectOption(opt.id)}
          >
            {opt.text}{answered && opt.isCorrect ? " ✓" : answered && answers[question.id] === opt.id ? " ✗" : ""}
          </button>
        ))}
      </div>
      {answered && <p role="status" className="mt-2 font-bold">{question.options.some(o => o.id === answers[question.id] && o.isCorrect) ? "Правильно!" : "Неверно. Правильный ответ выделен зелёным."}</p>}
      <button
        className="btn btn-primary mt-3"
        onClick={handleNext}
        disabled={!answered}
      >
        {current + 1 === total ? "Завершить" : "Далее"}
      </button>
      {!user && (
        <p className="text-sm text-secondary mt-2">
          <Link to="/login" style={{ color: "#6c5ce7" }}>
            Войди
          </Link>
          , чтобы результат сохранился.
        </p>
      )}
    </div>
  );
}

import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import quizzes from "../data/quizzes.json";
import { useAuth } from "../context/AuthContext";
import { saveAttempt } from "../lib/storage";

export default function QuizPlayPage() {
  const { id } = useParams();
  const quiz = quizzes.find((q) => q.id === id);
  const { user } = useAuth();
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);

  if (!quiz) return <div className="error-box">Квиз не найден</div>;

  const questions = quiz.questions;
  const question = questions[current];
  const total = questions.length;

  const selectOption = (optionId) => {
    setAnswers((prev) => ({ ...prev, [question.id]: optionId }));
  };

  const handleNext = () => {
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
      saveAttempt({
        id: crypto.randomUUID(),
        userEmail: user.email,
        quizId: quiz.id,
        quizTitle: quiz.title,
        score,
        maxScore,
        createdAt: new Date().toISOString(),
      });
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
      <div className="flex flex-col gap-1">
        {question.options.map((opt) => (
          <button
            key={opt.id}
            className={`option-btn ${answers[question.id] === opt.id ? "selected" : ""}`}
            onClick={() => selectOption(opt.id)}
          >
            {opt.text}
          </button>
        ))}
      </div>
      <button
        className="btn btn-primary mt-3"
        onClick={handleNext}
        disabled={!answers[question.id]}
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

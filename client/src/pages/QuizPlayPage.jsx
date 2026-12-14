import { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";

const DEFAULT_TIME = 15;

export default function QuizPlayPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({}); // { [questionId]: optionId }
  const [revealed, setRevealed] = useState({}); // { [questionId]: true }
  const [timedOut, setTimedOut] = useState({}); // { [questionId]: true }
  const [timeLeft, setTimeLeft] = useState(null);
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const advancingRef = useRef(false);

  // Загрузка квиза (solo — с is_correct)
  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setLoadError("");
    api
      .quiz(id)
      .then((data) => {
        if (mounted) setQuiz(data);
      })
      .catch((err) => {
        if (mounted) setLoadError(err.message);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [id]);

  const questions = quiz?.questions || [];
  const total = questions.length;
  const question = questions[current];
  const perQuestion = quiz?.time_per_question ?? DEFAULT_TIME;

  // Сброс таймера при смене вопроса
  useEffect(() => {
    if (!question || result) return;
    advancingRef.current = false;
    setTimeLeft(perQuestion);
  }, [current, question, perQuestion, result]);

  // Отсчёт
  useEffect(() => {
    if (result || timeLeft === null || !question) return;
    if (revealed[question.id]) return;
    if (timeLeft <= 0) {
      handleTimeout();
      return;
    }
    const t = setTimeout(
      () => setTimeLeft((s) => (s === null ? null : s - 1)),
      1000,
    );
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, result, question, revealed]);

  const revealCurrent = (isTimeout) => {
    if (!question) return;
    setRevealed((prev) => ({ ...prev, [question.id]: true }));
    if (isTimeout) setTimedOut((prev) => ({ ...prev, [question.id]: true }));
  };

  const handleTimeout = () => {
    if (advancingRef.current) return;
    advancingRef.current = true;
    revealCurrent(true);
  };

  const selectOption = (optionId) => {
    if (!question || revealed[question.id]) return;
    setAnswers((prev) => ({ ...prev, [question.id]: optionId }));
    revealCurrent(false);
  };

  const correctOptionId = (q) => q.options.find((o) => o.isCorrect)?.id;

  const handleNext = () => {
    if (current + 1 < total) {
      setCurrent((c) => c + 1);
      return;
    }
    finishQuiz();
  };

  const finishQuiz = async () => {
    const score = questions.reduce((acc, q) => {
      const selected = answers[q.id];
      return acc + (selected && selected === correctOptionId(q) ? 1 : 0);
    }, 0);

    const breakdown = questions.map((q) => {
      const selected = answers[q.id] ?? null;
      const correct = correctOptionId(q);
      return {
        questionId: q.id,
        selectedOptionId: selected,
        correctOptionId: correct,
        isCorrect: selected === correct && !timedOut[q.id],
        timedOut: !!timedOut[q.id],
      };
    });

    if (!user) {
      setResult({ anonymous: true, score, maxScore: total, breakdown });
      return;
    }

    setSaving(true);
    setSaveError("");
    try {
      // Отправляем ответы на сервер — сервер пересчитает и сохранит попытку
      const payloadAnswers = {};
      questions.forEach((q) => {
        payloadAnswers[q.id] = answers[q.id] ?? null;
      });
      const data = await api.saveAttempt({
        quizId: quiz.id,
        answers: payloadAnswers,
      });
      setResult({
        score: data.attempt.score,
        maxScore: data.attempt.maxScore,
        breakdown,
      });
    } catch (err) {
      setSaveError(err.message);
      setResult({ error: true, score, maxScore: total, breakdown });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="glass card text-center">Загрузка...</div>;
  if (loadError) return <div className="error-box">{loadError}</div>;
  if (!quiz) return <div className="error-box">Квиз не найден</div>;
  if (saving)
    return <div className="glass card text-center">Сохраняем результат...</div>;

  if (result) {
    return (
      <div
        className="glass card glass-lg"
        style={{ maxWidth: 700, margin: "0 auto" }}
      >
        <h2 className="text-2xl font-bold text-center">Результат</h2>
        <p className="text-xl mt-2 text-center">
          {result.score} / {result.maxScore}
        </p>

        {result.error && <div className="error-box mt-2">{saveError}</div>}
        {result.anonymous && (
          <p className="text-secondary text-center mt-2">
            Ты прошёл квиз без входа — результат не сохранён.{" "}
            <Link to="/login" style={{ color: "#6c5ce7" }}>
              Войди
            </Link>
            .
          </p>
        )}

        <div className="flex flex-col gap-2 mt-3">
          {result.breakdown.map((b, i) => {
            const q = questions[i];
            const correctOpt = q.options.find(
              (o) => o.id === b.correctOptionId,
            );
            const selectedOpt = q.options.find(
              (o) => o.id === b.selectedOptionId,
            );
            return (
              <div key={b.questionId} className="glass card">
                <p className="font-bold">{q.text}</p>
                <p
                  className="text-sm mt-1"
                  style={{ color: b.isCorrect ? "#16a34a" : "#e74c3c" }}
                >
                  {b.isCorrect
                    ? "✓ Верно"
                    : b.timedOut
                      ? "⏱ Время вышло"
                      : "✗ Неверно"}
                </p>
                {!b.isCorrect && selectedOpt && (
                  <p className="text-sm text-secondary mt-1">
                    Твой ответ: {selectedOpt.text}
                  </p>
                )}
                <p className="text-sm mt-1" style={{ color: "#16a34a" }}>
                  Правильный: {correctOpt?.text}
                </p>
              </div>
            );
          })}
        </div>

        <div className="flex gap-2 mt-3" style={{ justifyContent: "center" }}>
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

  const isRevealed = revealed[question.id];
  const selected = answers[question.id];
  const isTimedOut = timedOut[question.id];
  const correctId = correctOptionId(question);

  return (
    <div
      className="glass card glass-lg"
      style={{ maxWidth: 700, margin: "0 auto" }}
    >
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm text-secondary">
          Вопрос {current + 1} из {total}
        </span>
        <span
          className="text-sm"
          style={{
            color: timeLeft !== null && timeLeft <= 5 ? "#e74c3c" : undefined,
            fontWeight: 600,
          }}
        >
          ⏱ {isRevealed ? "—" : timeLeft} с
        </span>
      </div>

      <div className="progress-track mb-2">
        <div
          className="progress-fill"
          style={{ width: `${((current + 1) / total) * 100}%` }}
        />
      </div>

      <h2 className="text-lg font-bold mb-2">{question.text}</h2>

      <div className="flex flex-col gap-1">
        {question.options.map((opt) => {
          const isSelected = selected === opt.id;
          const showCorrect = isRevealed && opt.id === correctId;
          const showWrongSelected =
            isRevealed && isSelected && opt.id !== correctId;
          return (
            <button
              key={opt.id}
              className={`option-btn ${isSelected ? "selected" : ""}`}
              onClick={() => selectOption(opt.id)}
              disabled={isRevealed}
              style={
                showCorrect
                  ? {
                      borderColor: "#16a34a",
                      background: "rgba(22,163,74,0.15)",
                    }
                  : showWrongSelected
                    ? {
                        borderColor: "#e74c3c",
                        background: "rgba(231,76,60,0.12)",
                      }
                    : undefined
              }
            >
              {opt.text}
              {showCorrect && " ✓"}
              {showWrongSelected && " ✗"}
            </button>
          );
        })}
      </div>

      {isTimedOut && (
        <p className="text-sm mt-2" style={{ color: "#e74c3c" }}>
          Время вышло — ответ засчитан как неверный.
        </p>
      )}

      <button
        className="btn btn-primary mt-3"
        onClick={handleNext}
        disabled={!isRevealed}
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

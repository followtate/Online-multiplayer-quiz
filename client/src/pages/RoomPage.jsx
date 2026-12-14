import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";

const POLL_LOBBY = 5000;
const POLL_GAME = 1500;

export default function RoomPage() {
  const { code } = useParams();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [state, setState] = useState(null);
  const [error, setError] = useState("");
  const [answerError, setAnswerError] = useState("");
  const [selected, setSelected] = useState(null);
  const [answeredQuestion, setAnsweredQuestion] = useState(null);

  const pollTimer = useRef(null);
  const inFlight = useRef(false);

  const isHost = state && user && state.host?.id === user.id;
  const status = state?.status;
  const pollInterval = status === "playing" ? POLL_GAME : POLL_LOBBY;

  // основной polling
  useEffect(() => {
    let cancelled = false;

    const tick = async () => {
      if (inFlight.current) return;
      inFlight.current = true;
      try {
        const data = await api.roomState(code);
        if (!cancelled) {
          setState(data);
          setError("");
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        inFlight.current = false;
      }
    };

    tick();
    pollTimer.current = setInterval(tick, pollInterval);
    return () => {
      cancelled = true;
      clearInterval(pollTimer.current);
    };
  }, [code, pollInterval]);

  // сброс выбора при смене вопроса
  const currentIndex = state?.currentQuestionIndex;
  useEffect(() => {
    setSelected(null);
    setAnswerError("");
  }, [currentIndex]);

  const myPlayer = useMemo(() => {
    if (!state || !user) return null;
    return state.players?.find((p) => p.userId === user.id) || null;
  }, [state, user]);

  const iAnsweredThis = useMemo(() => {
    if (!state || !myPlayer) return false;
    return state.answers?.some((a) => a.playerId === myPlayer.id) || false;
  }, [state, myPlayer]);

  const handleAnswer = async (optionId) => {
    if (!state || !state.question) return;
    if (iAnsweredThis) return;
    setSelected(optionId);
    setAnswerError("");
    try {
      await api.roomAnswer({
        code,
        questionIndex: state.currentQuestionIndex,
        optionId,
      });
    } catch (err) {
      setAnswerError(err.message);
      setSelected(null);
    }
  };

  const handleStart = async () => {
    try {
      await api.roomStart({ code });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleNext = async () => {
    try {
      await api.roomNext({ code });
    } catch (err) {
      setError(err.message);
    }
  };

  if (authLoading)
    return <div className="glass card text-center">Загрузка...</div>;
  if (!user)
    return (
      <Link to="/login" className="btn btn-primary">
        Войти
      </Link>
    );
  if (error && !state) return <div className="error-box">{error}</div>;
  if (!state)
    return <div className="glass card text-center">Подключение...</div>;

  // Комната завершена
  if (state.status === "finished") {
    return (
      <div
        className="glass card glass-lg"
        style={{ maxWidth: 700, margin: "0 auto" }}
      >
        <h1 className="text-2xl font-bold text-center">Игра завершена</h1>
        <p className="text-secondary text-center mt-1">Комната {code}</p>
        <div className="flex flex-col gap-2 mt-3">
          {[...state.players]
            .sort((a, b) => b.score - a.score)
            .map((p, i) => (
              <div
                key={p.id}
                className="glass card flex justify-between items-center"
              >
                <span>
                  {i + 1}. {p.name} {p.userId === user.id ? "(ты)" : ""}
                </span>
                <span className="font-bold">{p.score}</span>
              </div>
            ))}
        </div>
        <div className="flex gap-2 mt-3" style={{ justifyContent: "center" }}>
          <Link to="/quizzes" className="btn">
            К квизам
          </Link>
          <Link to="/profile" className="btn btn-primary">
            В профиль
          </Link>
        </div>
      </div>
    );
  }

  // Лобби
  if (state.status === "lobby") {
    return (
      <div
        className="glass card glass-lg"
        style={{ maxWidth: 700, margin: "0 auto" }}
      >
        <h1 className="text-2xl font-bold">Комната {code}</h1>
        <p className="text-secondary mt-1">Квиз: {state.quizTitle}</p>
        <p className="text-sm mt-2">
          Поделись кодом:{" "}
          <b style={{ fontSize: 20, letterSpacing: 2 }}>{code}</b>
        </p>

        <h2 className="text-lg font-bold mt-3 mb-2">
          Игроки ({state.players.length})
        </h2>
        <div className="flex flex-col gap-1">
          {state.players.map((p) => (
            <div key={p.id} className="glass card flex justify-between">
              <span>
                {p.name} {p.userId === user.id ? "(ты)" : ""}
              </span>
              {state.host?.id === p.userId && (
                <span className="text-sm text-secondary">хост</span>
              )}
            </div>
          ))}
        </div>

        {isHost ? (
          <button
            className="btn btn-primary mt-3"
            style={{ width: "100%" }}
            onClick={handleStart}
          >
            Начать игру
          </button>
        ) : (
          <p className="text-secondary text-sm mt-3">
            Ждём, пока хост начнёт игру…
          </p>
        )}
      </div>
    );
  }

  // Игра
  const q = state.question;
  const revealed = state.revealed;
  const timeLeft = state.timeLeft;

  return (
    <div
      className="glass card glass-lg"
      style={{ maxWidth: 800, margin: "0 auto" }}
    >
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm text-secondary">
          Вопрос {(state.currentQuestionIndex ?? 0) + 1} из{" "}
          {state.totalQuestions}
        </span>
        <span
          className="text-sm"
          style={{
            color: timeLeft <= 5 ? "#e74c3c" : undefined,
            fontWeight: 600,
          }}
        >
          ⏱ {revealed ? "—" : `${timeLeft} с`}
        </span>
      </div>

      <div className="progress-track mb-2">
        <div
          className="progress-fill"
          style={{
            width: `${((state.currentQuestionIndex + 1) / state.totalQuestions) * 100}%`,
          }}
        />
      </div>

      <h2 className="text-lg font-bold mb-2">{q.text}</h2>

      <div className="flex flex-col gap-1">
        {q.options.map((opt) => {
          const isSelected = selected === opt.id;
          const showCorrect = revealed && opt.id === state.correctOptionId;
          const showWrongSelected =
            revealed && isSelected && opt.id !== state.correctOptionId;
          return (
            <button
              key={opt.id}
              className={`option-btn ${isSelected ? "selected" : ""}`}
              onClick={() => handleAnswer(opt.id)}
              disabled={revealed || iAnsweredThis}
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

      {answerError && <div className="error-box mt-2">{answerError}</div>}

      <p className="text-sm text-secondary mt-2">
        Ответили: {state.answeredCount} из {state.players.length}
      </p>

      {revealed && (
        <>
          <p className="text-sm mt-2" style={{ color: "#16a34a" }}>
            Правильный ответ:{" "}
            {q.options.find((o) => o.id === state.correctOptionId)?.text}
          </p>
          {isHost && (
            <button className="btn btn-primary mt-3" onClick={handleNext}>
              {state.currentQuestionIndex + 1 === state.totalQuestions
                ? "Завершить игру"
                : "Следующий вопрос"}
            </button>
          )}
          {!isHost && (
            <p className="text-secondary text-sm mt-2">
              Ждём хоста, чтобы перейти дальше…
            </p>
          )}
        </>
      )}

      <div className="mt-3">
        <h3 className="font-semibold mb-1">Счёт</h3>
        <div className="flex flex-col gap-1">
          {[...state.players]
            .sort((a, b) => b.score - a.score)
            .map((p) => (
              <div key={p.id} className="flex justify-between text-sm">
                <span>
                  {p.name} {p.userId === user.id ? "(ты)" : ""}
                </span>
                <span className="font-bold">{p.score}</span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}

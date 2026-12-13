import { useRef, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getAttemptsByUser } from "../lib/storage";

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const fileInputRef = useRef(null);

  const [avatar, setAvatar] = useState(user?.avatar || (user ? localStorage.getItem(`avatar_${user.email}`) : "") || "");
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || "");

  if (!user) return <Navigate to="/login" replace />;

  const attempts = getAttemptsByUser(user.email);

  const totalAttempts = attempts.length;

  const avgPercent = totalAttempts
    ? Math.round(
        (attempts.reduce((sum, a) => sum + a.score / (a.maxScore || 1), 0) /
          totalAttempts) *
          100,
      )
    : 0;

  const bestPercent = totalAttempts
    ? Math.round(
        Math.max(...attempts.map((a) => (a.score / (a.maxScore || 1)) * 100)),
      )
    : 0;

  const successfulAttempts = attempts.filter(
    (a) => a.maxScore > 0 && a.score / a.maxScore >= 0.7,
  ).length;

  const getInitials = (value) => {
    return value
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  };

  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Выберите изображение");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Размер изображения не должен превышать 2 МБ");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const image = reader.result;
      try { updateProfile({avatar: image}); setAvatar(image); } catch(e) { alert(e.message); }

      // Временное сохранение аватара в браузере

    };

    reader.readAsDataURL(file);
  };

  const handleSaveName = () => {
    // Здесь нужно подключить обновление пользователя
    // через AuthContext, чтобы имя сохранялось в аккаунте.
    if (!name.trim()) return;
    try { updateProfile({name}); setIsEditing(false); } catch(e) { alert(e.message); }
  };

  const sortedAttempts = attempts
    .slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-4">
      {/* Шапка профиля */}
      <div className="glass card glass-lg">
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <div className="relative">
            <div
              className="rounded-full overflow-hidden flex items-center justify-center"
              style={{
                width: 112,
                height: 112,
                background: "var(--accent, #635BFF)",
                color: "white",
                fontSize: 36,
                fontWeight: 700,
                border: "4px solid rgba(12, 12, 12, 0.2)",
              }}
            >
              {avatar ? (
                <img
                  src={avatar}
                  alt="Аватар пользователя"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />
              ) : (
                getInitials(name || user.name || "П")
              )}
            </div>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn btn-primary"
              style={{
                position: "absolute",
                bottom: 0,
                right: 0,
                width: 34,
                height: 34,
                padding: 0,
                borderRadius: "50%",
              }}
              title="Изменить аватар"
            >
              ✎
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handleAvatarChange}
            />
          </div>

          <div className="flex-1 text-center sm:text-left">
            <p className="text-secondary text-sm mb-1">Личный кабинет</p>

            {isEditing ? (
              <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input"
                  placeholder="Ваше имя"
                />

                <button className="btn btn-primary" onClick={handleSaveName}>
                  Сохранить
                </button>

                <button
                  className="btn"
                  onClick={() => {
                    setName(user.name || "");
                    setIsEditing(false);
                  }}
                >
                  Отмена
                </button>
              </div>
            ) : (
              <>
                <h1 className="text-2xl font-bold">
                  {user.name || "Пользователь"}
                </h1>

                <p className="text-secondary mt-1">{user.email}</p>

                <button className="btn mt-3" onClick={() => setIsEditing(true)}>
                  ✎ Редактировать профиль
                </button>
              </>
            )}
          </div>

          <div className="text-center">
            <div className="text-3xl">🎓</div>
            <p className="text-sm text-secondary">{user.role === "admin" ? "Администратор" : "Участник"}</p>
          </div>
        </div>
      </div>

      {/* Статистика */}
      <div>
        <h2 className="text-lg font-bold mb-2">Моя статистика</h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="glass card">
            <div className="text-2xl mb-2">📝</div>
            <p className="text-3xl font-bold">{totalAttempts}</p>
            <p className="text-secondary text-sm">Всего попыток</p>
          </div>

          <div className="glass card">
            <div className="text-2xl mb-2">📊</div>
            <p className="text-3xl font-bold">{avgPercent}%</p>
            <p className="text-secondary text-sm">Средний результат</p>
          </div>

          <div className="glass card">
            <div className="text-2xl mb-2">🏆</div>
            <p className="text-3xl font-bold">{bestPercent}%</p>
            <p className="text-secondary text-sm">Лучший результат</p>
          </div>
        </div>
      </div>

      {/* Достижения */}
      <div>
        <h2 className="text-lg font-bold mb-2">Мои достижения</h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="glass card">
            <div className="text-3xl mb-2">🚀</div>
            <p className="font-bold">Первый шаг</p>
            <p className="text-secondary text-sm">Пройден первый квиз</p>
            {totalAttempts >= 1 && (
              <span className="text-sm mt-2 block">✓ Получено</span>
            )}
          </div>

          <div className="glass card">
            <div className="text-3xl mb-2">🔥</div>
            <p className="font-bold">Активный ученик</p>
            <p className="text-secondary text-sm">Пройдено 5 квизов</p>
            {totalAttempts >= 5 && (
              <span className="text-sm mt-2 block">✓ Получено</span>
            )}
          </div>

          <div className="glass card">
            <div className="text-3xl mb-2">🏆</div>
            <p className="font-bold">Отличный результат</p>
            <p className="text-secondary text-sm">Результат не менее 90%</p>
            {bestPercent >= 90 && (
              <span className="text-sm mt-2 block">✓ Получено</span>
            )}
          </div>
        </div>
      </div>

      {/* История */}
      <div>
        <h2 className="text-lg font-bold mb-3">История прохождений</h2>

        {totalAttempts === 0 ? (
          <div className="glass card text-center">
            <div className="text-4xl mb-3">📚</div>
            <p className="font-bold">Здесь пока пусто</p>
            <p className="text-secondary text-sm mt-1">
              Пройди свой первый квиз, и здесь появится история твоих
              результатов.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {sortedAttempts.map((a) => {
              const percent = Math.round((a.score / (a.maxScore || 1)) * 100);

              return (
                <div
                  key={a.id}
                  className="glass card flex justify-between items-center gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-bold truncate">{a.quizTitle}</p>

                    <p className="text-secondary text-sm mt-1">
                      {formatDate(a.createdAt)}
                    </p>

                    <div
                      style={{
                        width: 120,
                        maxWidth: "100%",
                        height: 5,
                        background: "rgba(128,128,128,0.2)",
                        borderRadius: 10,
                        marginTop: 8,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${percent}%`,
                          height: "100%",
                          background: percent >= 70 ? "#16a34a" : "#f59e0b",
                        }}
                      />
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-xl font-bold">
                      {a.score}/{a.maxScore}
                    </p>

                    <p className="text-secondary text-sm">{percent}%</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

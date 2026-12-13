import { Routes, Route, Link, Outlet, useNavigate } from "react-router-dom";
import CreateQuizPage from "./pages/CreateQuizPage";
import HomePage from "./pages/HomePage";
import QuizzesPage from "./pages/QuizzesPage";
import QuizDetailPage from "./pages/QuizDetailPage";
import QuizPlayPage from "./pages/QuizPlayPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ProfilePage from "./pages/ProfilePage";
import { useAuth } from "./context/AuthContext";

function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <>
      <header className="header">
        <div className="container">
          <Link to="/" className="logo">
            Quiz
          </Link>
          <nav className="nav">
            <Link to="/quizzes">Квизы</Link>
            {user ? (
              <>
                <Link to="/quizzes/create" className="btn btn-primary">+ Создать квиз</Link>
                {user.role === "admin" && <span className="badge">Админ</span>}
                <Link to="/profile">{user.name || user.email}</Link>
                <button
                  className="btn"
                  onClick={() => {
                    logout();
                    navigate("/");
                  }}
                >
                  Выйти
                </button>
              </>
            ) : (
              <>
                <Link to="/login">Войти</Link>
                <Link to="/register" className="btn btn-primary">
                  Регистрация
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="container mt-3" style={{ paddingBottom: 60 }}>
        <Outlet />
      </main>
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="quizzes" element={<QuizzesPage />} />
        <Route path="quizzes/create" element={<CreateQuizPage />} />
        <Route path="quizzes/:id" element={<QuizDetailPage />} />
        <Route path="quizzes/:id/play" element={<QuizPlayPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route
          path="*"
          element={
            <div className="glass card text-center">
              <h2>404</h2>
            </div>
          }
        />
      </Route>
    </Routes>
  );
}

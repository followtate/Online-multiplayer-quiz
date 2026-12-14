import { Routes, Route, Link, Outlet, useNavigate } from "react-router-dom";
import HomePage from "./pages/HomePage";
import QuizzesPage from "./pages/QuizzesPage";
import QuizDetailPage from "./pages/QuizDetailPage";
import QuizPlayPage from "./pages/QuizPlayPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ProfilePage from "./pages/ProfilePage";
import CreateQuizPage from "./pages/CreateQuizPage";
import CreateRoomPage from "./pages/CreateRoomPage";
import JoinRoomPage from "./pages/JoinRoomPage";
import RoomPage from "./pages/RoomPage";
import { useAuth } from "./context/AuthContext";

function Layout() {
  const { user, loading, logout } = useAuth();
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
            <Link to="/rooms/join">Войти в комнату</Link>
            {user ? (
              <>
                <Link to="/profile">{user.name || user.email}</Link>
                <button
                  className="btn"
                  onClick={async () => {
                    await logout();
                    navigate("/");
                  }}
                >
                  Выйти
                </button>
              </>
            ) : loading ? null : (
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
        <Route path="quizzes/new" element={<CreateQuizPage />} />
        <Route path="quizzes/:id" element={<QuizDetailPage />} />
        <Route path="quizzes/:id/play" element={<QuizPlayPage />} />
        <Route path="rooms/new" element={<CreateRoomPage />} />
        <Route path="rooms/join" element={<JoinRoomPage />} />
        <Route path="rooms/:code" element={<RoomPage />} />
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

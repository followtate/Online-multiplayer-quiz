import { Link } from "react-router-dom";
import { getQuizzes } from "../lib/storage";

export default function HomePage() {
  const quizzes = getQuizzes();
  return (
    <div className="flex flex-col gap-3">
      <section
        className="glass card text-center"
        style={{ padding: "60px 40px" }}
      >
        <h1 className="text-2xl font-bold">Проверь свои знания</h1>
        <p className="text-secondary mt-1">
          Выбирай квиз и отвечай на вопросы. Результат сохраняется в профиле.
        </p>
        <Link
          to="/quizzes"
          className="btn btn-primary mt-3"
          style={{ display: "inline-block" }}
        >
          К квизам
        </Link>
      </section>
      <h2 className="text-lg font-bold">Популярное</h2>
      {quizzes.map((quiz) => (
        <Link
          key={quiz.id}
          to={`/quizzes/${quiz.id}`}
          className="glass card"
          style={{ textDecoration: "none" }}
        >
          <h3 className="text-lg font-bold">{quiz.title}</h3>
          <p className="text-secondary text-sm mt-1">{quiz.description}</p>
          <span className="text-sm mt-2" style={{ display: "inline-block" }}>
            {quiz.questions.length} вопросов →
          </span>
        </Link>
      ))}
    </div>
  );
}

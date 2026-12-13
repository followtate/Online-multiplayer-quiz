# Quiz Platform

MVP : каталог квизов, аутентификация, прохождение с проверкой на сервере.

## Стек

- Frontend: React 18 + Vite (JavaScript/JSX)
- Backend: Node.js + Express
- БД: PostgreSQL + Prisma
- Auth: JWT

## Запуск

1. `npm run install:all`
2. Скопируй `.env.example` → `.env` в `server/` и `client/`
3. `npx prisma migrate dev` в `server/`
4. `npm run dev`

## Структура проекта

quiz-platform/
├── client/ # React (Vite + JS + JSX)
├── server/ # Node.js (Express + JS)
├── .gitignore
├── README.md
└── package.json

client/
├── public/
│ └── favicon.svg
├── src/
│ ├── app/
│ │ ├── App.jsx # корневой компонент
│ │ ├── router.jsx # все роуты
│ │ └── providers.jsx # QueryClientProvider + AuthProvider
│ │
│ ├── pages/
│ │ ├── HomePage.jsx
│ │ ├── QuizzesPage.jsx
│ │ ├── QuizDetailPage.jsx
│ │ ├── QuizPlayPage.jsx
│ │ ├── LoginPage.jsx
│ │ ├── RegisterPage.jsx
│ │ ├── ProfilePage.jsx
│ │ ├── AboutPage.jsx
│ │ └── NotFoundPage.jsx
│ │
│ ├── features/
│ │ ├── auth/
│ │ │ ├── api.js # register, login, me
│ │ │ ├── hooks.js # useLogin, useRegister, useMe, useLogout
│ │ │ ├── AuthContext.jsx # user + accessToken
│ │ │ └── components/
│ │ │ ├── LoginForm.jsx
│ │ │ └── RegisterForm.jsx
│ │ │
│ │ ├── quizzes/
│ │ │ ├── api.js # getQuizzes, getQuiz
│ │ │ ├── hooks.js # useQuizzes, useQuiz
│ │ │ └── components/
│ │ │ ├── QuizCard.jsx
│ │ │ ├── QuizList.jsx
│ │ │ └── QuizMeta.jsx
│ │ │
│ │ └── attempts/
│ │ ├── api.js # submitAttempt
│ │ ├── hooks.js # useSubmitAttempt, useMyAttempts
│ │ └── components/
│ │ ├── QuestionView.jsx
│ │ ├── ProgressBar.jsx
│ │ ├── AttemptResult.jsx
│ │ └── AttemptHistory.jsx
│ │
│ ├── shared/
│ │ ├── api/
│ │ │ ├── client.js # axios instance + интерсепторы
│ │ │ └── queryClient.js
│ │ ├── ui/
│ │ ├── Button.jsx # кнопка с вариантами (primary/secondary/ghost)
│ │ ├── Input.jsx # инпут с label и ошибкой
│ │ ├── Card.jsx # обёртка-карточка
│ │ ├── Spinner.jsx # лоадер
│ │ ├── ErrorState.jsx # блок «что-то пошло не так» + кнопка «Повторить»
│ │ ├── EmptyState.jsx # блок «здесь пока пусто»
│ │ ├── Badge.jsx # маленький бейдж (например, «5 вопросов»)
│ │ └── index.js # реэкспорт: export { Button } from './Button'
│ │ ├── lib/
│ │ │ ├── validators.js # zod-схемы
│ │ │ └── formatDate.js
│ │ ├── hooks/
│ │ │ └── useRequireAuth.js
│ │ └── config.js # API_URL
│ │
│ ├── layouts/
│ │ ├── RootLayout.jsx
│ │ ├── Header.jsx
│ │ └── Footer.jsx
│ │
│ ├── styles/
│ │ └── index.css
│ ├── main.jsx
│
│
├── index.html
├── vite.config.js
├── jsconfig.json # чтобы редактор понимал алиасы (опц.)
├── .env.example # VITE_API_URL=http://localhost:4000/api
└── package.json

server/
├── src/
│ ├── index.js # http.createServer(app).listen
│ ├── app.js # express: helmet, cors, morgan, routes
│ │
│ ├── config/
│ │ └── env.js # читает process.env, проверяет наличие
│ │
│ ├── db/
│ │ ├── prisma.js # PrismaClient singleton
│ │ └── seed.js # сид: 3–5 готовых квизов
│ │
│ ├── modules/
│ │ ├── auth/
│ │ │ ├── auth.routes.js
│ │ │ ├── auth.controller.js
│ │ │ ├── auth.service.js
│ │ │ └── auth.schema.js # zod: email, password, name
│ │ │
│ │ ├── users/
│ │ │ └── users.service.js
│ │ │
│ │ ├── quizzes/
│ │ │ ├── quizzes.routes.js
│ │ │ ├── quizzes.controller.js
│ │ │ ├── quizzes.service.js # select БЕЗ isCorrect
│ │ │ └── quizzes.schema.js
│ │ │
│ │ └── attempts/
│ │ ├── attempts.routes.js
│ │ ├── attempts.controller.js
│ │ ├── attempts.service.js # проверка ответов, подсчёт очков
│ │ └── attempts.schema.js
│ │
│ ├── middlewares/
│ │ ├── auth.middleware.js
│ │ ├── error.middleware.js
│ │ ├── validate.middleware.js
│ │ ├── notFound.middleware.js
│ │ └── rateLimit.middleware.js
│ │
│ ├── lib/
│ │ ├── jwt.js
│ │ ├── password.js
│ │ └── ApiError.js
│ │
│ └── routes.js
│
├── prisma/
│ ├── schema.prisma # схема та же, не зависит от TS
│ └── migrations/
├── .env.example
├── package.json
└── (nodemon.json опционально)

import { findUser, saveUser, saveAttempt } from "./storage";

const DEMO_EMAIL = "demo@example.com";
const DEMO_PASSWORD = "password123";

export function seedDemoData() {
  if (findUser(DEMO_EMAIL)) return;

  saveUser({
    name: "Demo User",
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
  });

  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  const demoAttempts = [
    {
      id: "demo-attempt-1",
      userEmail: DEMO_EMAIL,
      quizId: "q1",
      quizTitle: "Основы JavaScript",
      score: 2,
      maxScore: 3,
      createdAt: new Date(now - 1 * day).toISOString(),
    },
    {
      id: "demo-attempt-2",
      userEmail: DEMO_EMAIL,
      quizId: "q2",
      quizTitle: "Основы React",
      score: 2,
      maxScore: 2,
      createdAt: new Date(now - 3 * day).toISOString(),
    },
    {
      id: "demo-attempt-3",
      userEmail: DEMO_EMAIL,
      quizId: "q3",
      quizTitle: "Основы Node.js",
      score: 1,
      maxScore: 2,
      createdAt: new Date(now - 7 * day).toISOString(),
    },
    {
      id: "demo-attempt-4",
      userEmail: DEMO_EMAIL,
      quizId: "q1",
      quizTitle: "Основы JavaScript",
      score: 3,
      maxScore: 3,
      createdAt: new Date(now - 14 * day).toISOString(),
    },
  ];

  demoAttempts.forEach(saveAttempt);
}

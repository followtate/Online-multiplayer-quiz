import { findUser, saveUser, saveAttempt, getAttempts, updateUser } from "./storage";

import { makePassword } from "./password";

const DEMO_EMAIL = "demo@example.com";
const DEMO_PASSWORD = "password123";

export async function seedDemoData() {
  const admin = findUser("admin@example.com");
  if (!admin) saveUser({name: "Администратор", email: "admin@example.com", role: "admin", ...await makePassword("Admin123!")});
  else if (admin.role !== "admin") updateUser(admin.email, {role: "admin", ...await makePassword("Admin123!")});
  if (findUser(DEMO_EMAIL)) return;

  saveUser({
    name: "Demo User",
    email: DEMO_EMAIL,
    role: "user",
    ...await makePassword(DEMO_PASSWORD),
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

  demoAttempts.filter(a => !getAttempts().some(x => x.id === a.id)).forEach(saveAttempt);
}

import defaults from "../data/quizzes.json";
const USERS_KEY = "quiz_users";
const ATTEMPTS_KEY = "quiz_attempts";
const CURRENT_KEY = "quiz_current_user";
const QUIZZES_KEY = "quiz_catalog_v1";
export const normalizeEmail = email => email.trim().toLowerCase();
const read = (key, fallback) => JSON.parse(localStorage.getItem(key) ?? JSON.stringify(fallback));
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
export const getUsers = () => read(USERS_KEY, []);
export const findUser = email => getUsers().find(u => normalizeEmail(u.email) === normalizeEmail(email));
export function saveUser(user) {
  if (findUser(user.email)) throw new Error("Этот email уже зарегистрирован");
  write(USERS_KEY, [...getUsers(), user]);
}
export function updateUser(email, changes) {
  const users = getUsers().map(u => normalizeEmail(u.email) === normalizeEmail(email) ? {...u, ...changes} : u);
  write(USERS_KEY, users);
  return findUser(email);
}
export function safeUser(user) {
  return user ? {name: user.name, email: user.email, role: user.role || "user", avatar: user.avatar || ""} : null;
}
export const setCurrentUser = user => write(CURRENT_KEY, {email: user.email});
export function getCurrentUser() {
  const session = read(CURRENT_KEY, null);
  return session?.email ? safeUser(findUser(session.email)) : null;
}
export const logout = () => localStorage.removeItem(CURRENT_KEY);
export const getAttempts = () => read(ATTEMPTS_KEY, []);
export const saveAttempt = attempt => write(ATTEMPTS_KEY, [...getAttempts(), attempt]);
export const getAttemptsByUser = email => getAttempts().filter(a => normalizeEmail(a.userEmail) === normalizeEmail(email));
export const getQuizzes = () => read(QUIZZES_KEY, defaults);
export function createQuiz(quiz) {
  const user = getCurrentUser();
  if (!user) throw new Error("Войдите в аккаунт");
  if (!quiz.title.trim() || !quiz.questions.length || quiz.questions.some(q => !q.text.trim() || q.options.length < 2 || q.options.some(o => !o.text.trim()) || q.options.filter(o => o.isCorrect).length !== 1)) throw new Error("Заполните все вопросы и выберите правильные ответы");
  const created = {...quiz, id: crypto.randomUUID(), authorEmail: user.email};
  write(QUIZZES_KEY, [...getQuizzes(), created]);
  return created;
}
export function deleteQuiz(id) {
  if (getCurrentUser()?.role !== "admin") throw new Error("Только администратор может удалять квизы");
  write(QUIZZES_KEY, getQuizzes().filter(q => q.id !== id));
}

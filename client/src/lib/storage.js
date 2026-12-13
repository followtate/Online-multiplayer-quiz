const USERS_KEY = "quiz_users";
const ATTEMPTS_KEY = "quiz_attempts";
const CURRENT_KEY = "quiz_current_user";

export function getUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
}

export function saveUser(user) {
  const users = getUsers();
  users.push(user);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function findUser(email) {
  return getUsers().find((u) => u.email === email);
}

export function setCurrentUser(user) {
  localStorage.setItem(CURRENT_KEY, JSON.stringify(user));
}

export function getCurrentUser() {
  const raw = localStorage.getItem(CURRENT_KEY);
  return raw ? JSON.parse(raw) : null;
}

export function logout() {
  localStorage.removeItem(CURRENT_KEY);
}

export function getAttempts() {
  return JSON.parse(localStorage.getItem(ATTEMPTS_KEY) || "[]");
}

export function saveAttempt(attempt) {
  const all = getAttempts();
  all.push(attempt);
  localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(all));
}

export function getAttemptsByUser(email) {
  return getAttempts().filter((a) => a.userEmail === email);
}

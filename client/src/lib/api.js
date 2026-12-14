async function request(url, opts = {}) {
  const res = await fetch(url, {
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
    ...opts,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(data.error || `HTTP ${res.status}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  // auth
  register: (body) =>
    request("/api/auth/register.php", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  login: (body) =>
    request("/api/auth/login.php", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  logout: () => request("/api/auth/logout.php", { method: "POST" }),
  me: () => request("/api/auth/me.php"),

  // quizzes
  quizzes: () => request("/api/quizzes/index.php"),
  quiz: (id) => request(`/api/quizzes/show.php?id=${encodeURIComponent(id)}`),
  createQuiz: (body) =>
    request("/api/quizzes/create.php", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  // attempts
  attempts: () => request("/api/attempts/index.php"),
  saveAttempt: (body) =>
    request("/api/attempts/create.php", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  // room
  roomCreate: (body) =>
    request("/api/room/create.php", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  roomJoin: (body) =>
    request("/api/room/join.php", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  roomStart: (body) =>
    request("/api/room/start.php", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  roomAnswer: (body) =>
    request("/api/room/answer.php", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  roomNext: (body) =>
    request("/api/room/next.php", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  roomState: (code) =>
    request(`/api/room/state.php?code=${encodeURIComponent(code)}`),
};
/*
КОНТРАКТ API (кратко):
GET  /api/quizzes/index.php   -> [{id,title,description,category,difficulty,duration,icon,tags[],time_per_question,question_count}]
GET  /api/quizzes/show.php?id -> {..., questions:[{id,text,options:[{id,text}]}]}   // без is_correct!
POST /api/quizzes/create.php  -> {id}  (body: {title,description,category,timePerQuestion,questions:[{text,options:[{text,isCorrect}]}]})
GET  /api/attempts/index.php  -> [{id,quizId,quizTitle,score,maxScore,mode,createdAt}]
POST /api/attempts/create.php -> {attempt}  (body: {quizId, answers:{[questionId]:optionId}})
GET  /api/auth/me.php         -> {user:{id,name,email,avatar}|null}
POST /api/auth/register.php   -> {user}
POST /api/auth/login.php      -> {user}
POST /api/auth/logout.php     -> {ok:true}
*/

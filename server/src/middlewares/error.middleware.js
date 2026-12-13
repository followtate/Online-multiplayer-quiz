export const errorMiddleware = (err, req, res, next) => {
  const status = err.status || 500;
  const message = err.message || "Внутренняя ошибка сервера";
  if (status >= 500) console.error(err);
  res.status(status).json({ error: { message, code: status } });
};

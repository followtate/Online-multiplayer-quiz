export const notFoundMiddleware = (req, res) => {
  res.status(404).json({ error: { message: "Не найдено", code: 404 } });
};

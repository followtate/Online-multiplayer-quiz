import { verifyAccessToken } from "../lib/jwt.js";
import { ApiError } from "../lib/ApiError.js";

export const authMiddleware = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return next(new ApiError(401, "Требуется авторизация"));
  }
  try {
    const payload = verifyAccessToken(header.slice(7));
    req.user = payload; // { userId, email }
    next();
  } catch {
    next(new ApiError(401, "Невалидный токен"));
  }
};

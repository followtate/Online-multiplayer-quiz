import { prisma } from "../../db/prisma.js";
import { hashPassword, comparePassword } from "../../lib/password.js";
import { signAccessToken } from "../../lib/jwt.js";
import { ApiError } from "../../lib/ApiError.js";

const publicUser = (u) => ({ id: u.id, email: u.email, name: u.name });

export async function register({ name, email, password }) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing)
    throw new ApiError(409, "Пользователь с таким email уже существует");

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: { name, email, passwordHash },
  });

  const accessToken = signAccessToken({ userId: user.id, email: user.email });
  return { user: publicUser(user), accessToken };
}

export async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new ApiError(401, "Неверный email или пароль");

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) throw new ApiError(401, "Неверный email или пароль");

  const accessToken = signAccessToken({ userId: user.id, email: user.email });
  return { user: publicUser(user), accessToken };
}

export async function getMe(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new ApiError(404, "Пользователь не найден");
  return publicUser(user);
}

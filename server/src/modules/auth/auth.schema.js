import { z } from "zod";

export const registerSchema = z.object({
  body: z.object({
    name: z.string().optional(),
    email: z.string().email("Некорректный email"),
    password: z.string().min(6, "Пароль минимум 6 символов"),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email("Некорректный email"),
    password: z.string().min(1, "Введите пароль"),
  }),
});

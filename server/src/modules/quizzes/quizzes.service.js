import { prisma } from "../../db/prisma.js";

// Список квизов (без вопросов — только мета)
export async function listQuizzes() {
  return prisma.quiz.findMany({
    select: {
      id: true,
      title: true,
      description: true,
      createdAt: true,
      _count: { select: { questions: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

// Детали квиза — ВАЖНО: select без isCorrect
export async function getQuizById(id) {
  const quiz = await prisma.quiz.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      description: true,
      questions: {
        orderBy: { order: "asc" },
        select: {
          id: true,
          text: true,
          order: true,
          options: {
            orderBy: { order: "asc" },
            select: { id: true, text: true, order: true }, // БЕЗ isCorrect
          },
        },
      },
    },
  });
  return quiz;
}

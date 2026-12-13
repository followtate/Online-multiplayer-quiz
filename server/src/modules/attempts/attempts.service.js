import { prisma } from "../../db/prisma.js";
import { ApiError } from "../../lib/ApiError.js";

export async function submitAttempt(userId, { quizId, answers }) {
  // 1. Загружаем квиз с ПРАВИЛЬНЫМИ ответами (только здесь!)
  const quiz = await prisma.quiz.findUnique({
    where: { id: quizId },
    include: {
      questions: {
        include: { options: true },
      },
    },
  });
  if (!quiz) throw new ApiError(404, "Квиз не найден");

  // 2. Считаем очки
  let score = 0;
  let maxScore = 0;
  const breakdown = [];
  const attemptAnswersData = [];

  for (const question of quiz.questions) {
    maxScore += question.points;
    const submitted = answers.find((a) => a.questionId === question.id);
    if (!submitted) continue;

    const option = question.options.find((o) => o.id === submitted.optionId);
    const isCorrect = option?.isCorrect ?? false;

    if (isCorrect) score += question.points;

    breakdown.push({
      questionId: question.id,
      questionText: question.text,
      selectedOptionId: submitted.optionId,
      correctOptionId: question.options.find((o) => o.isCorrect)?.id,
      isCorrect,
    });

    attemptAnswersData.push({
      questionId: question.id,
      selectedOptionId: submitted.optionId,
      isCorrect,
    });
  }

  // 3. Сохраняем попытку
  const attempt = await prisma.attempt.create({
    data: {
      userId,
      quizId,
      score,
      maxScore,
      answers: { create: attemptAnswersData },
    },
    select: { id: true, score: true, maxScore: true, createdAt: true },
  });

  return { ...attempt, breakdown };
}

export async function listMyAttempts(userId) {
  return prisma.attempt.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      score: true,
      maxScore: true,
      createdAt: true,
      quiz: { select: { id: true, title: true } },
    },
  });
}

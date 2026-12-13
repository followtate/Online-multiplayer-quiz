import { z } from "zod";

export const submitAttemptSchema = z.object({
  body: z.object({
    quizId: z.string().min(1),
    answers: z
      .array(
        z.object({
          questionId: z.string().min(1),
          optionId: z.string().min(1),
        }),
      )
      .min(1, "Нужно ответить хотя бы на один вопрос"),
  }),
});

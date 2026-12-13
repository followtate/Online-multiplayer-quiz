import { listQuizzes, getQuizById } from "./quizzes.service.js";
import { ApiError } from "../../lib/ApiError.js";

export const listController = async (req, res, next) => {
  try {
    const quizzes = await listQuizzes();
    // _count.questions → questions для удобства фронта
    const mapped = quizzes.map((q) => ({
      ...q,
      questions: { length: q._count.questions },
      _count: undefined,
    }));
    res.json(mapped);
  } catch (e) {
    next(e);
  }
};

export const detailController = async (req, res, next) => {
  try {
    const quiz = await getQuizById(req.params.id);
    if (!quiz) throw new ApiError(404, "Квиз не найден");
    res.json(quiz);
  } catch (e) {
    next(e);
  }
};

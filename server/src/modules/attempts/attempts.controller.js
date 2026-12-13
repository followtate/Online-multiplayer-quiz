import { submitAttempt, listMyAttempts } from "./attempts.service.js";

export const submitController = async (req, res, next) => {
  try {
    const result = await submitAttempt(req.user.userId, req.body);
    res.status(201).json(result);
  } catch (e) {
    next(e);
  }
};

export const myAttemptsController = async (req, res, next) => {
  try {
    res.json(await listMyAttempts(req.user.userId));
  } catch (e) {
    next(e);
  }
};

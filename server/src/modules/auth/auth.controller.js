import { register, login, getMe } from "./auth.service.js";

export const registerController = async (req, res, next) => {
  try {
    res.status(201).json(await register(req.body));
  } catch (e) {
    next(e);
  }
};

export const loginController = async (req, res, next) => {
  try {
    res.json(await login(req.body));
  } catch (e) {
    next(e);
  }
};

export const meController = async (req, res, next) => {
  try {
    res.json(await getMe(req.user.userId));
  } catch (e) {
    next(e);
  }
};

import { Router } from "express";
import {
  registerController,
  loginController,
  meController,
} from "./auth.controller.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { registerSchema, loginSchema } from "./auth.schema.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { authLimiter } from "../../middlewares/rateLimit.middleware.js";

const router = Router();

router.post(
  "/register",
  authLimiter,
  validate(registerSchema),
  registerController,
);
router.post("/login", authLimiter, validate(loginSchema), loginController);
router.get("/me", authMiddleware, meController);

export default router;

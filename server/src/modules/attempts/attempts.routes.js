import { Router } from "express";
import {
  submitController,
  myAttemptsController,
} from "./attempts.controller.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { submitAttemptSchema } from "./attempts.schema.js";

const router = Router();

router.post(
  "/",
  authMiddleware,
  validate(submitAttemptSchema),
  submitController,
);
router.get("/me", authMiddleware, myAttemptsController);

export default router;

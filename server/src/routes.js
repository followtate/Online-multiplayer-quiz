import { Router } from "express";
import authRoutes from "./modules/auth/auth.routes.js";
import quizRoutes from "./modules/quizzes/quizzes.routes.js";
import attemptRoutes from "./modules/attempts/attempts.routes.js";

const router = Router();

router.get("/health", (req, res) => res.json({ status: "ok" }));
router.use("/auth", authRoutes);
router.use("/quizzes", quizRoutes);
router.use("/attempts", attemptRoutes);

export default router;

import { Router } from "express";
import rateLimit from "express-rate-limit";
import auth from "../middleware/auth.js";
import { login, me, register } from "../controllers/authController.js";

const router = Router();
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: "draft-7", legacyHeaders: false, message: { message: "Too many sign-in attempts. Try again later." } });
router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.get("/me", auth, me);
export default router;

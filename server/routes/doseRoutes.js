import { Router } from "express";
import auth from "../middleware/auth.js";
import { doseHistory, todayDoses, updateDoseStatus } from "../controllers/doseController.js";

const router = Router();
router.use(auth);
router.get("/today", todayDoses);
router.get("/history", doseHistory);
router.patch("/:id", updateDoseStatus);
export default router;

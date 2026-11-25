import { Router } from "express";
import auth from "../middleware/auth.js";
import { dashboard } from "../controllers/dashboardController.js";

const router = Router();
router.get("/", auth, dashboard);
export default router;

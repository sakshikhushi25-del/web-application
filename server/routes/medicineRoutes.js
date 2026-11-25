import { Router } from "express";
import auth from "../middleware/auth.js";
import { createMedicine, deleteMedicine, getMedicine, listMedicines, updateMedicine } from "../controllers/medicineController.js";

const router = Router();
router.use(auth);
router.route("/").get(listMedicines).post(createMedicine);
router.route("/:id").get(getMedicine).put(updateMedicine).delete(deleteMedicine);
export default router;

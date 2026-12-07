import { Router } from "express";
import { aktenhilfe, proofread } from "../controllers/aiController.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.post("/proofread", authenticate, proofread);
router.post("/aktenhilfe", authenticate, aktenhilfe);

export default router;

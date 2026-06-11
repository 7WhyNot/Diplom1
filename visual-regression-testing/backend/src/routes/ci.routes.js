import { Router } from "express";
import { handleTrigger } from "../controllers/ci.ctrl.js";
import { requireApiKey } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/trigger", requireApiKey, handleTrigger);

export default router;

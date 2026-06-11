import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import predictionsRouter from "./predictions.js";
import analyticsRouter from "./analytics.js";
import settingsRouter from "./settings.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(predictionsRouter);
router.use(analyticsRouter);
router.use(settingsRouter);

export default router;

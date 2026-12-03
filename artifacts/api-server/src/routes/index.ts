import { Router, type IRouter } from "express";
import healthRouter from "./health";
import alumniRouter from "./alumni";

const router: IRouter = Router();

router.use(healthRouter);
router.use(alumniRouter);

export default router;

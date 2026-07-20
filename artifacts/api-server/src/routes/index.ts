import { Router, type IRouter } from "express";
import healthRouter from "./health";
import shopRouter from "./shop";
import subscribersRouter from "./subscribers";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/shop", shopRouter);
router.use("/subscribers", subscribersRouter);

export default router;

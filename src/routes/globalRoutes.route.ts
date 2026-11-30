import { Router } from "express";
import authRouter from "./auth.route";
import userRouter from "./user.route";

const indexRouter = Router();
// URL: /

// auth:
indexRouter.use("/auth", authRouter);
// user:
indexRouter.use("/users", userRouter);


export default indexRouter;

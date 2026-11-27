import { Router } from "express";
import authRouter from "./auth.route";
import userRouter from "./user.route";

const globalRouter = Router();
// URL: /

// auth:
globalRouter.use("/auth", authRouter);
// user:
globalRouter.use("/users", userRouter);


export default globalRouter;

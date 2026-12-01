import { Router } from "express";
import authRouter from "./auth.route";
import userRouter from "./user.route";
import brandRouter from "./brand.route";
import categoryRouter from "./category.route";
import firmRouter from "./firm.route";
import productRouter from "./product.route";
import purchaseRouter from "./purchase.route";
import saleRouter from "./sale.route";
import documentRouter from "./document.route";

 export const indexRouter = Router();

// URL: /

indexRouter.use("/auth", authRouter);
indexRouter.use("/users", userRouter);
indexRouter.use("/firms", firmRouter);
indexRouter.use("/brands", brandRouter);
indexRouter.use("/categories", categoryRouter);
indexRouter.use("/products", productRouter);
indexRouter.use("/purchases", purchaseRouter);
indexRouter.use("/sales", saleRouter);
indexRouter.use("/documents", documentRouter);

export default indexRouter;
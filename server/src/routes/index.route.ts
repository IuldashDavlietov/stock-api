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

const routes = [
  { path: "/auth", router: authRouter },
  { path: "/users", router: userRouter },
  { path: "/firms", router: firmRouter },
  { path: "/brands", router: brandRouter },
  { path: "/categories", router: categoryRouter },
  { path: "/products", router: productRouter },
  { path: "/purchases", router: purchaseRouter },
  { path: "/sales", router: saleRouter },
  { path: "/documents", router: documentRouter },
];

routes.forEach(({ path, router }) => {
  indexRouter.use(path, router);
});

export default indexRouter;
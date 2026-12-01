import { Router } from "express";
import validate from "../middlewares/validate";
import {list, create, update, remove, read} from "../controllers/purchase.controller";
import { idParams } from "../schemas/common";
import { createPurchaseSchema, updatePurchaseSchema } from "../schemas/purchase";
import { authorize } from "../middlewares/permissions";

const router = Router();

// URL: /purchases
const params = validate({ params: idParams });
const createBody = validate({ body: createPurchaseSchema });
const updateBody = validate({ params: idParams, body: updatePurchaseSchema });

router
  .route("/")
  .get(authorize("read:purchases"), list)
  .post(authorize("create:purchases"), createBody, create);

router
  .route("/:id")
  .get(authorize("read:purchases"), params, read)
  .put(authorize("update:purchases"), updateBody, update)
  .patch(authorize("update:purchases"), updateBody, update)
  .delete(authorize("delete:purchases"), params, remove);


export default router;

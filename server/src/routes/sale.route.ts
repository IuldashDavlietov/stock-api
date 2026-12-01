import { Router } from "express";
import validate from "../middlewares/validate";
import {list, read, create, update, remove} from "../controllers/sale.controller";
import { idParams } from "../schemas/common";
import { createSaleSchema, updateSaleSchema } from "../schemas/sale";
import { authorize } from "../middlewares/permissions";

const router = Router();

// URL: /sales
const params = validate({ params: idParams });
const createBody = validate({ body: createSaleSchema });
const updateBody = validate({ params: idParams, body: updateSaleSchema });

router
  .route("/")
  .get(authorize("read:sales"), list)
  .post(authorize("create:sales"), createBody, create);

router
  .route("/:id")
  .get(authorize("read:sales"), params, read)
  .put(authorize("update:sales"), updateBody, update)
  .patch(authorize("update:sales"), updateBody, update)
  .delete(authorize("delete:sales"), params, remove);

export default router;

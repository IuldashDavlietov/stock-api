import { Router } from "express";
import  {list, create, read, update, remove} from "../controllers/product.controller";
import validate from "../middlewares/validate";
import { idParams } from "../schemas/common";
import { createProductSchema, updateProductSchema } from "../schemas/product";
import { authorize } from "../middlewares/permissions";

const router = Router();

// URL: /products
const params = validate({ params: idParams });
const createBody = validate({ body: createProductSchema });
const updateBody = validate({ params: idParams, body: updateProductSchema });

router
  .route("/")
  .get(authorize("read:products"), list)
  .post(authorize("create:products"), createBody, create);

router
  .route("/:id")
  .get(authorize("read:products"), params, read)
  .put(authorize("update:products"), updateBody, update)
  .patch(authorize("update:products"), updateBody, update)
  .delete(authorize("delete:products"), params, remove);

export default router;

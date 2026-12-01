import { Router } from "express";
import { list, create, read, update, remove } from "../controllers/brand.controller";
import validate from "../middlewares/validate";
import { idParams } from "../schemas/common";
import { createBrandSchema, updateBrandSchema } from "../schemas/brand";
import { authorize, authorizeSelfOr } from "../middlewares/permissions";

const router = Router();

// URL: /brands
const params = validate({ params: idParams });
const createBody = validate({ body: createBrandSchema });
const updateBody = validate({ params: idParams, body: updateBrandSchema });

router.route("/").get(authorize("read:brands"), list).post(authorize("create:brands"), createBody, create);

router
  .route("/:id")
  .get(authorizeSelfOr("read:brands"), params, read)
  .put(authorizeSelfOr("update:brands"), updateBody, update)
  .patch(authorizeSelfOr("update:brands"), updateBody, update)
  .delete(authorizeSelfOr("delete:brands"), params, remove);

export default router;

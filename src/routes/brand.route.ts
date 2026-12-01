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

router.route("/").get(authorize("read:users"), list).post(authorize("create:users"), createBody, create);

router
  .route("/:id")
  .get(authorizeSelfOr("read:users"), params, read)
  .put(authorizeSelfOr("update:users"), updateBody, update)
  .patch(authorizeSelfOr("update:users"), updateBody, update)
  .delete(authorizeSelfOr("delete:users"), params, remove);

export default router;

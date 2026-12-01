import { Router } from "express";
import validate from "../middlewares/validate";
import { idParams } from "../schemas/common";
import { createUserSchema, updateUserSchema } from "../schemas/user";
import { authorize, authorizeSelfOr } from "../middlewares/permissions";
import { create, list, read, remove, update } from "../controllers/user.controller";

const router = Router();

// URL: /users

const params = validate({ params: idParams });
const createBody = validate({ body: createUserSchema });
const updateBody = validate({ params: idParams, body: updateUserSchema });

router.route("/")
.get(authorize("read:users"), list)
.post(authorize("create:users"), createBody, create);

router
  .route("/:id")
  .get(authorizeSelfOr("read:users"), params, read)
  .put(authorizeSelfOr("update:users"), updateBody, update)
  .patch(authorizeSelfOr("update:users"), updateBody, update)
  .delete(authorizeSelfOr("delete:users"), params, remove);

export default router;

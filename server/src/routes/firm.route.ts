import { Router } from "express";
import {list, create, read, update, remove} from "../controllers/firm.controller";
import { authorize } from "../middlewares/permissions";
import validate from "../middlewares/validate";
import { idParams } from "../schemas/common";
import { createFirmSchema, updateFirmSchema } from "../schemas/firm";

const router = Router();

// URL: /firms
const params = validate({ params: idParams });
const createBody = validate({ body: createFirmSchema });
const updateBody = validate({ params: idParams, body: updateFirmSchema });

router
  .route("/")
  .get(authorize("read:firms"), list)
  .post(authorize("create:firms"), createBody, create);

router
  .route("/:id")
  .get(authorize("read:firms"), params, read)
  .put(authorize("update:firms"), updateBody, update)
  .patch(authorize("update:firms"), updateBody, update)
  .delete(authorize("delete:firms"), params, remove);


export default router;

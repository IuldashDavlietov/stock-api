import { Router } from "express";
import validate from "../middlewares/validate";
import { list, create, read, update, remove } from "../controllers/category.controller";
import { idParams } from "../schemas/common";
import { createCategorySchema, updateCategorySchema } from "../schemas/category";
import { authorize } from "../middlewares/permissions";

const router = Router();

// URL: /categorys

const params = validate({ params: idParams });
const createBody = validate({ body: createCategorySchema });
const updateBody = validate({ params: idParams, body: updateCategorySchema });

router
  .route("/")
  .get(authorize("read:categories"), list)
  .post(authorize("create:categories"), createBody, create);

router
  .route("/:id")
  .get(authorize("read:categories"), params, read)
  .put(authorize("update:categories"), updateBody, update)
  .patch(authorize("update:categories"), updateBody, update)
  .delete(authorize("delete:categories"), params, remove);

export default router;

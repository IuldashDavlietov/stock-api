import { Router } from "express";
import permissions from "../middlewares/permissions.middleware";
import { validateId, validateBody } from "../middlewares/validate.middleware";
import user from "../controllers/user.controller";

const router = Router();
// URL: /users

router
  .route("/")
  .get( user.list)
  .post(validateBody, user.create);

router
  .route("/:id")
  .get(validateId, user.read)
  .put(validateId, validateBody, user.update)
  .delete(validateId, user.remove);

export default router;
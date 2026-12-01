/* -------------------------------------------------------
    | FULLSTACK TEAM | NODEJS / EXPRESS |
------------------------------------------------------- */
// Middleware: permissions
// 401 -> we don't know who you are. 403 -> we know you, but you are not allowed.

import type { Request, RequestHandler } from "express";
import { hasPermission } from "../configs/permission.configs";
import type { Permission } from "../configs/permission.configs";
import { isOwnId } from "../helpers/authUser";
import CustomError from "../helpers/customError";
import type { IdParams } from "../types/api";

// True when the logged in, active user has the permission.
const can = (req: Request<any, any, any, any>, permission: Permission): boolean =>
  Boolean(req.user?.isActive && hasPermission(req.user.role, permission));

const checkAccess = (
  req: Request<any, any, any, any>,
  permission: Permission,
  isOwner = false,
): void => {
  if (!req.user) throw new CustomError("NoPermission: You must login.", 401);

  if (req.user.isActive && (isOwner || hasPermission(req.user.role, permission))) return;

  // Audit trail of refused requests.
  // req.log?.warn({ userId: req.user._id, role: req.user.role, permission }, "Permission denied");

  throw new CustomError("NoPermission: You are not allowed to do this.", 403);
};

// router.post("/", authorize("create:products"), create)
const authorize = (permission: Permission): RequestHandler<any, any, any, any> =>
  (req, res, next) => {
    checkAccess(req, permission);
    next();
  };

// For "/users/:id": the owner of the account passes, others need the permission.
const authorizeSelfOr = (permission: Permission): RequestHandler<IdParams, any, any, any> =>
  (req, res, next) => {
    checkAccess(req, permission, isOwnId(req.user, req.params.id));
    next();
  };

export { authorize, authorizeSelfOr, can };

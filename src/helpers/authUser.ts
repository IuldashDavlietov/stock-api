/* -------------------------------------------------------
    | FULLSTACK TEAM | NODEJS / EXPRESS |
------------------------------------------------------- */
// Both token types give req.user this same shape.

import { isRole } from "../configs/permission.configs";
import type { UserDocument } from "../models/user.model";
import type { AuthUser } from "../types/api";

const toAuthUser = (user: UserDocument): AuthUser => ({
  _id: user._id.toString(),
  username: user.username,
  email: user.email,
  role: user.role,
  isActive: user.isActive,
});

// jwt.verify returns "string | JwtPayload", so we check it has the fields we signed.
// Only these fields are copied: permissions inside the token are never trusted.
const readAuthUser = (value: unknown): AuthUser | null => {
  if (typeof value !== "object" || value === null) return null;

  const { _id, username, email, role, isActive } = value as Record<string, unknown>;

  if (
    typeof _id !== "string" ||
    typeof username !== "string" ||
    typeof email !== "string" ||
    typeof isActive !== "boolean" ||
    !isRole(role)
  )
    return null;

  return { _id, username, email, role, isActive };
};

// MongoDB reads "ABC" and "abc" as the same id, so we compare them the same way.
const isOwnId = (user: AuthUser | null | undefined, id: unknown): boolean =>
  typeof id === "string" && user?._id === id.toLowerCase();

export { toAuthUser, readAuthUser, isOwnId };

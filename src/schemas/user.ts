import { z } from "zod";
import { ROLES } from "../configs/permission.configs";
import { text } from "./common";

const password = z
  .string()
  .trim()
  .max(128)
  .regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/,
    "Password needs 8+ characters with upper case, lower case, number and one of @$!%*?&",
  );

// strictObject: any other field (isAdmin, _id...) is refused.
export const createUserSchema = z.strictObject({
  username: text,
  password,
  email: z.string().trim().max(200).pipe(z.email("Email is not valid")),
  firstName: text,
  lastName: text,
  // Only users with "create:users" / "update:users" may send these two.
  role: z.enum(ROLES).optional(),
  isActive: z.boolean().optional(),
});

export const updateUserSchema = createUserSchema.partial();

export type UserBody = z.infer<typeof createUserSchema>;

import { z } from "zod";

// Only strings are accepted, so a query operator like { "$ne": null } cannot get in.
export const loginSchema = z
  .strictObject({
    username: z.string().max(200).optional(),
    email: z.string().max(200).optional(),
    password: z.string().trim().min(1).max(128),
  })
  .refine((data) => data.username || data.email, {
    message: "Please enter username/email and password.",
    path: ["username"],
  });

export const refreshSchema = z.strictObject({
  refresh: z.string().min(1),
});

export type LoginBody = z.infer<typeof loginSchema>;
export type RefreshBody = z.infer<typeof refreshSchema>;

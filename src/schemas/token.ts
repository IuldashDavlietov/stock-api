import { z } from "zod";
import { objectId } from "./common";

export const createTokenSchema = z.strictObject({
  userId: objectId,
  token: z.string().trim().min(32).max(200),
});

export const updateTokenSchema = createTokenSchema.partial();

export type TokenBody = z.infer<typeof createTokenSchema>;

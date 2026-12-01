import { z } from "zod";
import { text, url } from "./common";

export const createFirmSchema = z.strictObject({
  name: text,
  phone: text,
  address: z.string().trim().min(1).max(500),
  image: url.optional(),
});

export const updateFirmSchema = createFirmSchema.partial();

export type FirmBody = z.infer<typeof createFirmSchema>;

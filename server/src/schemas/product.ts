import { z } from "zod";
import { objectId, text } from "./common";

export const createProductSchema = z.strictObject({
  categoryId: objectId,
  brandId: objectId,
  name: text,
  quantity: z.coerce.number().min(0).optional(),
});

export const updateProductSchema = createProductSchema.partial();

export type ProductBody = z.infer<typeof createProductSchema>;

import { z } from "zod";
import { text, url } from "./common";

export const createBrandSchema = z.strictObject({
  name: text,
  image: url.optional(),
});

export const updateBrandSchema = createBrandSchema.partial();

export type BrandBody = z.infer<typeof createBrandSchema>;

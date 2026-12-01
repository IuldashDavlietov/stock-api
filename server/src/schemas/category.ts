import { z } from "zod";
import { text } from "./common";

export const createCategorySchema = z.strictObject({
  name: text,
});

export const updateCategorySchema = createCategorySchema.partial();

export type CategoryBody = z.infer<typeof createCategorySchema>;

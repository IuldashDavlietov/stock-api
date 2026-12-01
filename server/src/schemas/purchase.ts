import { z } from "zod";
import { objectId, positiveNumber } from "./common";

// userId comes from the logged in user and priceTotal is calculated, so neither is accepted.
export const createPurchaseSchema = z.strictObject({
  firmId: objectId,
  brandId: objectId,
  productId: objectId,
  quantity: positiveNumber,
  price: positiveNumber,
});

export const updatePurchaseSchema = createPurchaseSchema.partial();

export type PurchaseBody = z.infer<typeof createPurchaseSchema>;

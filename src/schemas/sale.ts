import { z } from "zod";
import { objectId, positiveNumber } from "./common";

// userId comes from the logged in user and priceTotal is calculated, so neither is accepted.
export const createSaleSchema = z.strictObject({
  brandId: objectId,
  productId: objectId,
  quantity: positiveNumber,
  price: positiveNumber,
});

export const updateSaleSchema = createSaleSchema.partial();

export type SaleBody = z.infer<typeof createSaleSchema>;

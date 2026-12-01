// Pieces shared by the zod schemas.
// https://zod.dev

import { z } from "zod";

export const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Not a valid id");

export const idParams = z.strictObject({ id: objectId });

export const text = z.string().trim().min(1).max(200);

export const url = z.string().trim().max(2000);

// Numbers sent as text ("5") are accepted, as before.
export const positiveNumber = z.coerce.number().positive();

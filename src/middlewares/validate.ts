/* -------------------------------------------------------
    | FULLSTACK TEAM | NODEJS / EXPRESS |
------------------------------------------------------- */
// Middleware: validate
// $ npm i zod
// router.post("/", validate({ body: createBrandSchema }), create)

import type { RequestHandler } from "express";
import type { ZodType } from "zod";

interface Schemas {
  params?: ZodType;
  body?: ZodType;
}

// A failed parse throws a ZodError, and the errorHandler answers with 400.
// The query string is read-only in Express 5, queryHandler checks it.
const validate = ({ params, body }: Schemas): RequestHandler<any, any, any, any> =>
  (req, res, next) => {
    params?.parse(req.params);

    // The parsed body replaces the raw one.
    if (body) req.body = body.parse(req.body);

    next();
  };

export default validate;

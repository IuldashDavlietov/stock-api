import type { HydratedDocument, Model, QueryFilter } from "mongoose";
import type { IUser, UserDocument } from "../models/user.model";
import type { AccessData, AuthUser, ListDetails, ModelPopulate } from "./api";


// Teach TypeScript about what our middlewares add to req and res.
declare global {
  namespace Express {
    interface Request {
      // Simple Token gives the user document, JWT gives the data inside the token.
      user?: AuthUser | null;
    }

    interface Response {
      errorStatusCode?: number;
      getModelList<T>(
        Model: Model<T>,
        customFilter?: QueryFilter<T>,
        populate?: ModelPopulate,
      ): Promise<HydratedDocument<T>[]>;
      getModelListDetails<T>(Model: Model<T>, customFilter?: QueryFilter<T>): Promise<ListDetails>;
    }
  }
}

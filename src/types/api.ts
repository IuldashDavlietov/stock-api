// Shapes shared by controllers and middlewares.

import type { PopulateOptions } from "mongoose";
import type { Permission, Role } from "../configs/permission.configs";
import type { UserDocument } from "../models/user.model";

export type ModelPopulate = string | PopulateOptions | (string | PopulateOptions)[];

export interface ListOptions {
  // true (default): plain objects. false: mongoose documents.
  lean?: boolean;
}

export interface IdParams {
  id: string;
}

export interface ListDetails {
  filter: object;
  search: object;
  sort: object;
  skip: number;
  limit: number;
  page: number;
  totalRecords: number;
  pages:
    | false
    | {
        previos: number | false;
        current: number;
        next: number | false;
        total: number;
      };
}

export interface DataResponse<T> {
  error: false;
  data: T;
}

export interface ListResponse<T> extends DataResponse<T[]> {
  details: ListDetails;
}

// What req.user holds, for both token types.
export interface AuthUser {
  _id: string;
  username: string;
  email: string;
  role: Role;
  isActive: boolean;
}

// The data inside the access token.
export interface AccessData extends AuthUser {
  permissions: readonly Permission[];
}

export interface LoginResponse {
  error: false;
  bearer: { access: string; refresh: string };
  token: string;
  permissions: readonly Permission[];
  user: UserDocument;
}

export interface RefreshResponse {
  error: false;
  bearer: { access: string };
}

export interface MessageResponse {
  error: false;
  message: string;
}

export interface ErrorResponse {
  error: true;
  message: string;
  cause?: unknown;
}

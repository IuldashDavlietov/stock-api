/* -------------------------------------------------------
    | FULLSTACK TEAM | NODEJS / EXPRESS |
------------------------------------------------------- */

import { randomBytes } from "node:crypto";
import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import type { QueryFilter } from "mongoose";
import { env } from "../configs/env";
import { getPermissions } from "../configs/permission.configs";
import { toAuthUser } from "../helpers/authUser";
import CustomError from "../helpers/customError";
import { hashPassword, verifyPassword } from "../helpers/passwordEncrypt";
import Token from "../models/token.model";
import User from "../models/user.model";
import type { IUser, UserDocument } from "../models/user.model";
import type { LoginBody, RefreshBody } from "../schemas/auth";
import type { AccessData, LoginResponse, MessageResponse, RefreshResponse } from "../types/api";

// The permissions in the token are for the frontend (show or hide buttons).
// The API reads only the role and finds the permissions itself.
const createAccessToken = (user: UserDocument): string => {
  const accessData: AccessData = {
    ...toAuthUser(user),
    permissions: getPermissions(user.role),
  };

  return jwt.sign(accessData, env.ACCESS_KEY, { algorithm: "HS256", expiresIn: "15m" });
};

// jwt.verify returns "string | JwtPayload", so we check it has the field we signed.
const isRefreshData = (value: unknown): value is { _id: string } =>
  typeof value === "object" && value !== null && "_id" in value && typeof value._id === "string";

// Checked when the user does not exist, so both cases take the same time.
const dummyHash = hashPassword(randomBytes(32).toString("hex"));

type LoginHandler = RequestHandler<{}, LoginResponse, LoginBody>;

const login: LoginHandler = async (req, res) => {
  /*
        #swagger.tags = ["Authentication"]
        #swagger.summary = "Login"
        #swagger.description = 'Login with username (or email) and password for get Token and JWT.'
        #swagger.parameters["body"] = {
            in: "body",
            required: true,
            schema: {
                "username": "test",
                "password": "1234",
            }
        }
    */

  const { username, email, password } = req.body;

  const loginFields: QueryFilter<IUser>[] = [];
  if (username) loginFields.push({ username });
  if (email) loginFields.push({ email });

  // Every argon2 hash is different, so we find the user first and then compare.
  const user = await User.findOne({ $or: loginFields }).select("+password");

  if (!user) throw new CustomError("Wrong email/username or password.", 401);

  const check = await verifyPassword(password, user?.password);

  if (!check.valid) throw new CustomError("Wrong email/username or password.", 401);

  if (!user.isActive) throw new CustomError("This account is not active", 401);

  // Old password hashes are upgraded to argon2. updateOne does not run the hash hooks.
  if (check.needsRehash)
    await User.updateOne({ _id: user._id }, { password: await hashPassword(password) });

  // Simple Token
  let tokenData = await Token.findOne({ userId: user._id });
  if (!tokenData) {
    tokenData = await Token.create({
      userId: user._id,
      token: randomBytes(32).toString("hex"),
    });
  }

  // Json Web Token
  const access = createAccessToken(user);
  const refresh = jwt.sign({ _id: user._id.toString() }, env.REFRESH_KEY, {
    algorithm: "HS256",
    expiresIn: "1d",
  });

  res.status(200).send({
    error: false,
    bearer: { access, refresh },
    token: tokenData.token,
    permissions: getPermissions(user.role),
    user, // toJSON removes the password.
  });
};

type RefreshHandler = RequestHandler<{}, RefreshResponse, RefreshBody>;

const refresh: RefreshHandler = async (req, res) => {
  /*
        #swagger.tags = ['Authentication']
        #swagger.summary = 'JWT: Refresh'
        #swagger.description = 'Refresh access-token by refresh-token.'
        #swagger.parameters['body'] = {
            in: 'body',
            required: true,
            schema: {
                refresh: '___refreshToken___'
            }
        }
    */

  const { refresh } = req.body;

  // Without a callback, a wrong token throws here and goes to the error handler.
  // A throw inside the JS version's async callback crashes the app.
  let userData: unknown;
  try {
    userData = jwt.verify(refresh, env.REFRESH_KEY, { algorithms: ["HS256"] });
  } catch (error) {
    throw new CustomError(error instanceof Error ? error.message : String(error), 400);
  }

  if (!isRefreshData(userData)) throw new CustomError("Token data is broken.", 400);

  const user = await User.findById(userData._id);

  if (!user) throw new CustomError("Token data is broken.", 400);

  if (!user.isActive) throw new CustomError("This account is not active.", 401);

  res.status(200).send({
    error: false,
    bearer: { access: createAccessToken(user) },
  });
};

type LogoutHandler = RequestHandler<{}, MessageResponse>;

const logout: LogoutHandler = async (req, res) => {
  /*
        #swagger.tags = ["Authentication"]
        #swagger.summary = "Token: Logout"
        #swagger.description = 'Delete token-key.'
    */

  const currentUserId = req.user?._id;

  const result = currentUserId ? await Token.deleteOne({ userId: currentUserId }) : null;

  res.status(200).send({
    error: false,
    message: result?.deletedCount
      ? "User logout success and token deleted."
      : "User logout success You can delete token from your session.",
  });
};

export { login, refresh, logout };

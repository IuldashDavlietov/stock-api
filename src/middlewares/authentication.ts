/* -------------------------------------------------------
    | FULLSTACK TEAM | NODEJS / EXPRESS |
------------------------------------------------------- */

import type { RequestHandler } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { env } from "../configs/env";
import type { AccessData } from "../types/api";
import CustomError from "../helpers/customError";
import Token from "../models/token.model";
import { IUser, PopulatedUser } from "../models/user.model";

const authentication: RequestHandler = async (req, res, next) => {
  req.user = null;

  const auth = req.headers.authorization;
  const [scheme, token] = auth ? auth.trim().split(" ") : []; // ['Bearer', 'sdfdsfsdfsdaf']

  if (scheme === "Bearer" && token) {
    try {
      const decoded = jwt.verify(token, env.ACCESS_KEY) as JwtPayload & AccessData;
      req.user = decoded;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new CustomError("JWT Error: " + message, 401);
    }
  } else if (scheme === "Token" && token) {
    try {
      const tokenData = await Token.findOne({ token }).populate<{userId: PopulatedUser | null}>("userId").lean();
    
      if(!tokenData) throw new CustomError('Invalid Token', 402)

      req.user = tokenData?.userId

    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new CustomError("JWT Error: " + message, 401);
    }
  }

  next();
};

export default authentication;

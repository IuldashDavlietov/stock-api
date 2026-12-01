/* -------------------------------------------------------
    | FULLSTACK TEAM | NODEJS / EXPRESS |
------------------------------------------------------- */
// MongoDB Connection:

import mongoose from "mongoose";
import { env } from "./env";

const dbConnection = async (): Promise<typeof mongoose> => {
  try {
    const conn = await mongoose.connect(env.MONGODB);
    console.log("* DB Connected * ");
    return conn;
  } catch (err: unknown) {
    console.error("* DB Not Connected * ", err);
    throw err;
  }
};

/* ------------------------------------------------------- */
export { mongoose, dbConnection };

import type { HydratedDocument, Types } from "mongoose";
import { mongoose } from "../configs/dbConnection";
import uniqueValidator from "mongoose-unique-validator";

// Token Model:
export interface IToken {
  userId: Types.ObjectId;
  token: string;
  createdAt: Date;
  updatedAt: Date;
}

export type TokenBody = Pick<IToken, "token"> & { userId: string };
export type TokenDocument = HydratedDocument<IToken>;

const TokenSchema = new mongoose.Schema<IToken>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    
    token: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      index: true,
      immutable: true
    },
  },
  { collection: "tokens", timestamps: true },
);

TokenSchema.plugin(uniqueValidator, {
  message: "This {PATH} is exist",
});

export default mongoose.model<IToken>("Token", TokenSchema);

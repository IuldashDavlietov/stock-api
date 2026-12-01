import type { HydratedDocument, Types } from "mongoose";
import { mongoose } from "../configs/dbConnection";
import uniqueValidator from "mongoose-unique-validator";
import { Role, ROLES } from "../configs/permission.configs";
import { hashPassword } from "../helpers/passwordEncrypt";

// User Model:
export interface IUser {
  username: string;
  password: string;
  email: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
}

export type UserDocument = HydratedDocument<IUser>;

// Removes the password even when a query selected it.
const hidePassword = (doc: unknown, ret: object) => {
  Reflect.deleteProperty(ret, "password");
  return ret;
};

const UserSchema = new mongoose.Schema<IUser>(
  {
    username: {
      type: String,
      trim: true,
      required: true,
      unique: true,
    },

    password: {
      type: String,
      trim: true,
      required: true,
      // NOT returned by queries, unless asked with .select(+password)
      select: false,
    },

    email: {
      type: String,
      trim: true,
      required: [true, "An Email address is required"],
      unique: [true, "There is this email. Email field must be unique"],
      lowercase: true,
      validate: [
        (email: string) => {
          return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email);
        },
        "Email format is not valid",
      ],
    },

    firstName: {
      type: String,
      trim: true,
      required: true,
    },

    lastName: {
      type: String,
      trim: true,
      required: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
    role: {
      type: String,
      enum: ROLES,
      default: "user",
    },
  },
  {
    collection: "users",
    timestamps: true,
    toJSON: { transform: hidePassword },
    toObject: { transform: hidePassword },
  },
);

UserSchema.plugin(uniqueValidator, {
  message: "This {PATH} is exist",
});

// Create
UserSchema.pre("save", async function () {
  // this -> the document
  if (this.isModified("password")) this.password = await hashPassword(this.password);
});

export default mongoose.model<IUser>("User", UserSchema);

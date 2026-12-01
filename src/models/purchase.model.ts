import type { HydratedDocument, Types } from "mongoose";
import { mongoose } from "../configs/dbConnection";

// Purchase Model:
export interface IPurchase {
  userId: Types.ObjectId;
  firmId: Types.ObjectId;
  brandId: Types.ObjectId;
  productId: Types.ObjectId;
  quantity: number;
  price: number;
  priceTotal: number;
  createdAt: Date;
  updatedAt: Date;
}

export type PurchaseBody = Pick<IPurchase, "quantity" | "price"> & {
  firmId: Types.ObjectId | string;
  brandId: Types.ObjectId | string;
  productId: Types.ObjectId | string;
  priceTotal?: number;
};
export type PurchaseDocument = HydratedDocument<IPurchase>;

const PurchaseSchema = new mongoose.Schema<IPurchase>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },

    firmId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Firm",
      required: true,
      immutable: true,
    },

    // brandId: {
    //   type: mongoose.Schema.Types.ObjectId,
    //   ref: "Brand",
    //   required: true,
    //   immutable: true,
    // },

    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      immutable: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    priceTotal: {
      type: Number,
      set: function (this: IPurchase) {
        return this.quantity * this.price;
      }, // only works if this field is sent
      default: function (this: IPurchase) {
        return this.quantity * this.price;
      }, // works on create
      transform: function (this: IPurchase) {
        return this.quantity * this.price;
      }, // works on update
    },
  },
  { collection: "purchases", timestamps: true },
);

export default mongoose.model<IPurchase>("Purchase", PurchaseSchema);

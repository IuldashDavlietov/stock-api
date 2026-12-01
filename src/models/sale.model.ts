import type { HydratedDocument, Types } from "mongoose";
import { mongoose } from "../configs/dbConnection";

// Sale Model:
export interface ISale {
  userId: Types.ObjectId;
  brandId: Types.ObjectId;
  productId: Types.ObjectId;
  quantity: number;
  price: number;
  priceTotal: number;
  createdAt: Date;
  updatedAt: Date;
}

export type SaleBody = Pick<ISale, "quantity" | "price"> & {
  brandId: Types.ObjectId | string;
  productId: Types.ObjectId | string;
  priceTotal?: number;
};
export type SaleDocument = HydratedDocument<ISale>;

const SaleSchema = new mongoose.Schema<ISale>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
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
      set: function (this: ISale) {
        return this.quantity * this.price;
      }, // only works if this field is sent
      default: function (this: ISale) {
        return this.quantity * this.price;
      }, // works on create
      transform: function (this: ISale) {
        return this.quantity * this.price;
      }, // works on update
    },
  },
  { collection: "sales", timestamps: true },
);

export default mongoose.model<ISale>("Sale", SaleSchema);

import type { HydratedDocument, Types } from "mongoose";
import { mongoose } from "../configs/dbConnection";
import uniqueValidator from "mongoose-unique-validator";

// Product Model:
export interface IProduct {
    categoryId: Types.ObjectId;
    brandId: Types.ObjectId;
    name: string;
    quantity: number;
    createdAt: Date;
    updatedAt: Date;
};

export type ProductBody = Pick<IProduct, "name"> & {
  categoryId: Types.ObjectId | string;
  brandId: Types.ObjectId | string;
  quantity?: number;
};
export type ProductDocument = HydratedDocument<IProduct>;

const ProductSchema = new mongoose.Schema<IProduct>(
    {
        categoryId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Category',
            required: true,
            immutable: true
        },

        brandId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Brand',
            required: true,
            immutable: true
        },

        name: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        quantity: {
            type: Number,
            required: true,
            default: 0,
            min: 0
        }
    },
    { collection: "products", timestamps: true },
);

ProductSchema.plugin(uniqueValidator, {
    message: "This {PATH} is exist",
});

export default mongoose.model<IProduct>("Product", ProductSchema);

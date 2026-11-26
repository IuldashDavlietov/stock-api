import type { HydratedDocument } from "mongoose";
import { mongoose } from "../configs/dbConnection";
import uniqueValidator from "mongoose-unique-validator";

// Brand Model:
export interface IBrand {
    name: string;
    image: string;
    createdAt: Date;
    updatedAt: Date;
};

export type BrandBody = Pick<IBrand, 'name' | 'image'>;
export type BrandDocument = HydratedDocument<IBrand>;

const BrandSchema = new mongoose.Schema<IBrand>(
    {
        name: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        image: {
            type: String,
            required: true,
             trim: true
        }
    },
    { collection: "brands", timestamps: true },
);

BrandSchema.plugin(uniqueValidator, {
    message: "This {PATH} is exist",
});

export default mongoose.model<IBrand>("Brand", BrandSchema);

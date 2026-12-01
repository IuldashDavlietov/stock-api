import type { HydratedDocument } from "mongoose";
import { mongoose } from "../configs/dbConnection";
import uniqueValidator from "mongoose-unique-validator";

// Firm Model:
export interface IFirm {
    name: string;
    phone: string;
    address: string;
    image: string;
    createdAt: Date;
    updatedAt: Date;
}

export type FirmBody = Pick<IFirm, "name" | "phone" | "address" | 'image'>;
export type FirmDocument = HydratedDocument<IFirm>;

const FirmSchema = new mongoose.Schema<IFirm>(
    {
        name: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        phone: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        address: {
            type: String,
            required: true,
            trim: true
        },

        image: {
            type: String,
            // required: true,
            trim: true
        }
    },
    { collection: "firms", timestamps: true },
);

FirmSchema.plugin(uniqueValidator, {
    message: "This {PATH} is exist",
});

export default mongoose.model<IFirm>("Firm", FirmSchema);

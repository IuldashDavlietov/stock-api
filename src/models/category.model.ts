import type { HydratedDocument } from "mongoose";
import { mongoose } from "../configs/dbConnection";
import uniqueValidator from "mongoose-unique-validator";

// Category Model:
export interface ICategory {
  name: string
    createdAt: Date;
    updatedAt: Date;
};

export type CategoryBody = Pick<ICategory, "name"> ;
export type CategoryDocument = HydratedDocument<ICategory>;

const CategorySchema = new mongoose.Schema<ICategory>(
    {
        name: {
            type: String,
            required: true,
            unique: true,
            trim:true
        },
    },
    { collection: "categories", timestamps: true },
);

CategorySchema.plugin(uniqueValidator, {
    message: "This {PATH} is exist",
});

export default mongoose.model<ICategory>("Category", CategorySchema);

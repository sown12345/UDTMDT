import slug from "mongoose-slug-updater";
import mongoose from "mongoose";
import { STATUS } from "../constants/enum.js";

const productsSchema = new mongoose.Schema(
    {
        categoryId: {
            type: [mongoose.SchemaTypes.ObjectId],
            required: true,
        },
        name: String,
        slug: { type: String, slug: "name", unique: true },

        description: {
            type: String,
            // required: true
        },
        thumbnail: {
            type: String,
            trim: true,
        },
        brand: {
            type: String,
            trim: true,
        },
        materials: [
            {
                type: String,
                trim: true,
            },
        ],
        status: {
            type: String,
            enum: Object.values(STATUS),
            trim: true,
            default: STATUS.ACTIVE,
        },
        deleted: {
            type: Boolean,
            default: false,
        },
        createdBy: {
            type: mongoose.SchemaTypes.ObjectId,
        },
        deletedBy: {
            type: mongoose.SchemaTypes.ObjectId,
        },
    },
    {
        timestamps: true,
        autoCreate: true,
    }
);

mongoose.plugin(slug);

const Product = mongoose.model("Product", productsSchema);

export default Product;

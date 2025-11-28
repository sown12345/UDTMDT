import slug from "mongoose-slug-updater";
import mongoose from "mongoose";
import { STATUS } from "../constants/enum.js";

const productsCategoriesSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },
        slug: {
            type: String,
            slug: "name",
            unique: true,
        },
        parentId: {
            type: mongoose.SchemaTypes.ObjectId,
            default: null,
        },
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
        autoIndex: true,
        autoSearchIndex: true,
    }
);

mongoose.plugin(slug);

const ProductCategory = mongoose.model(
    "ProductCategory",
    productsCategoriesSchema
);

export default ProductCategory;

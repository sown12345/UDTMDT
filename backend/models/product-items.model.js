import slug from "mongoose-slug-updater";
import mongoose from "mongoose";
import { STATUS } from "../constants/enum.js";

const productItemSchema = new mongoose.Schema(
    {
        productId: {
            type: mongoose.SchemaTypes.ObjectId,
            // require: true
        },
        color: {
            type: mongoose.SchemaTypes.ObjectId,
        },
        size: {
            type: mongoose.SchemaTypes.ObjectId,
        },
        sku: {
            type: String,
            trim: true,
        },
        price: {
            type: Number,
        },
        discount: {
            type: Number,
        },
        quantity: {
            type: Number,
        },
        thumbnails: [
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
        position: {
            type: Number,
        },
    },
    {
        timestamps: true,
        autoCreate: true,
    }
);

const ProductItem = mongoose.model("ProductItem", productItemSchema);

export default ProductItem;

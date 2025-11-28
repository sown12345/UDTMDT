import slug from "mongoose-slug-updater";
import mongoose from "mongoose";
import { STATUS } from "../constants/enum.js";

const productAssetSchema = new mongoose.Schema(
    {
        productId: {
            type: mongoose.Types.ObjectId,
            trim: true,
        },
        assetsId: {
            type: mongoose.Types.ObjectId,
            trim: true,
        },
        type: {
            type: String,
            trim: true,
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
        position: Number,
    },
    {
        timestamps: true,
        autoCreate: true,
    }
);


const ProductAssets = mongoose.model("ProductAssets", productAssetSchema);

export default ProductAssets;

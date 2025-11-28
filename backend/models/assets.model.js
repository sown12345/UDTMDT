import mongoose from "mongoose";
import { STATUS } from "../constants/enum.js";

const assetSchema = new mongoose.Schema(
    {
        filename: {
            type: String,
            trim: true,
        },
        path: {
            type: String,
            trim: true,
        },
        type: {
            type: String,
            trim: true,
        },
        size: {
            type: Number,
        },
        width: {
            type: Number,
        },
        height: {
            type: Number,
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
    }
);

const Assets = mongoose.model("Assets", assetSchema);

export default Assets;

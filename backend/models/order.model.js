import mongoose from "mongoose";
import { STATUS_ORDER } from "../constants/enum.js";

const orderSchema = new mongoose.Schema(
    {
        inforCustomer: {
            customerId: mongoose.SchemaTypes.ObjectId,
            fullname: String,
            email: String,
            phone: String,
            address: String,
            city: Number,
            district: Number,
            ward: Number,
            note: String,
        },
        items: [
            {
                productId: mongoose.SchemaTypes.ObjectId,
                productItemId: mongoose.SchemaTypes.ObjectId,
                name: String,
                color: String,
                size: String,
                quantity: Number,
                price: Number,
                discount: Number,
                thumbnail: String,
            },
        ],
        total: Number,
        status: {
            type: String,
            enum: Object.values(STATUS_ORDER),
            trim: true,
            default: STATUS_ORDER.PENDING,
        },
        deleted: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
        autoCreate: true,
    }
);

const Order = mongoose.model("Order", orderSchema);

export default Order;

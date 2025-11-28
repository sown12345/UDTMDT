import { model, Schema, Types } from "mongoose";
import { STATUS } from "../constants/enum.js";

const customersSchema = new Schema(
    {
        fullname: String,
        username: String,
        email: String,
        password: String,
        token: String,
        avatar: String,
        birthday: String,
        phone: String,
        genders: String,
        address: [
            {
                city: Number,
                district: Number,
                ward: Number,
                street: String,
                isDefault: {
                    type: Boolean,
                    default: false,
                },
            },
        ],
        deleted: {
            type: Boolean,
            default: false,
        },
        status: {
            type: String,
            default: STATUS.ACTIVE,
        },
    },
    {
        timestamps: true,
        autoCreate: true,
    }
);

const Customer = model("Customer", customersSchema);

export default Customer;

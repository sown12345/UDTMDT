import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import Customer from "../../models/customers.model.js";
import { ok, notFound } from "./_utils.js";

export async function register({ fullName, email, password, phone, address }) {
    const exists = await Customer.findOne({ email, deleted: false });
    if (exists) {
        const e = new Error("Email đã tồn tại");
        e.status = 400;
        throw e;
    }

    const hash = await bcrypt.hash(password || "123456", 10);

    const doc = await Customer.create({
        fullname: fullName,
        email,
        password: hash,
        phone,
        address,
    });

    const token = jwt.sign(
        { _id: doc._id, email: doc.email },
        process.env.JWT_SECRET,
        { expiresIn: "30d" }
    );

    return {
        token,
        customer: {
            _id: doc._id,
            fullName: doc.fullname, // map ngược lại cho FE
            email: doc.email,
        },
    };
}

export async function login({ email, password }) {
    const cus = await Customer.findOne({ email, deleted: false });
    if (!cus) {
        const e = new Error("Email không tồn tại");
        e.status = 400;
        throw e;
    }

    const match = await bcrypt.compare(password || "", cus.password || "");
    if (!match) {
        const e = new Error("Mật khẩu không đúng");
        e.status = 400;
        throw e;
    }

    const token = jwt.sign(
        { _id: cus._id, email: cus.email },
        process.env.JWT_SECRET,
        { expiresIn: "30d" }
    );

    return {
        token,
        customer: {
            _id: cus._id,
            fullName: cus.fullname,
            email: cus.email,
        },
    };
}

export async function getProfile(customerId) {
    const doc = await Customer.findById(customerId).select("-password");
    if (!doc || doc.deleted) notFound("Customer");
    return doc;
}

export async function updateProfile(customerId, payload) {
    const data = {};

    if (payload.fullName !== undefined) data.fullname = payload.fullName;
    if (payload.phone !== undefined) data.phone = payload.phone;
    if (payload.address !== undefined) data.address = payload.address;

    const doc = await Customer.findByIdAndUpdate(
        customerId,
        data,
        { new: true }
    ).select("-password");

    if (!doc) notFound("Customer");
    return doc;
}

export async function changePassword(customerId, { oldPassword, newPassword }) {
    const cus = await Customer.findById(customerId);
    if (!cus || cus.deleted) notFound("Customer");

    const match = await bcrypt.compare(oldPassword || "", cus.password || "");
    if (!match) {
        const e = new Error("Mật khẩu cũ không đúng");
        e.status = 400;
        throw e;
    }

    cus.password = await bcrypt.hash(newPassword, 10);
    await cus.save();
    return ok(true);
}

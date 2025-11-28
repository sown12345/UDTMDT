import jwt from "jsonwebtoken";
import Customer from "../models/customers.model.js";

export default async function checkLoginCustomer(req, _res, next) {
    try {
        const h = req.headers.authorization || "";
        const token =
            h.startsWith("Bearer ") ? h.slice(7) : (req.cookies?.customer_token || null);

        if (!token) {
            const e = new Error("Unauthorized");
            e.status = 401;
            throw e;
        }

        const payload = jwt.verify(token, process.env.JWT_SECRET);
        const cus = await Customer.findById(payload._id).lean();

        if (!cus || cus.deleted) {
            const e = new Error("Unauthorized");
            e.status = 401;
            throw e;
        }

        req.user = {
            _id: cus._id,
            email: cus.email,
            fullName: cus.fullname || "",
        };

        next();
    } catch (err) {
        next(err);
    }
}

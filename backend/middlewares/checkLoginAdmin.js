import jwt from "jsonwebtoken";
import Account from "../models/accounts.model.js";
import Role from "../models/roles.model.js";

export default async function checkLoginAdmin(req, _res, next) {
    try {
        // Lấy token từ header Authorization: Bearer <token>
        const auth = req.headers.authorization || "";
        const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;

        if (!token) {
            const e = new Error("Unauthorized");
            e.status = 401;
            throw e;
        }

        // verify token
        const payload = jwt.verify(token, process.env.JWT_SECRET);

        const accountId = payload.accountId || payload._id;
        if (!accountId) {
            const e = new Error("Unauthorized");
            e.status = 401;
            throw e;
        }

        const account = await Account.findOne({ _id: accountId, deleted: false }).lean();
        if (!account) {
            const e = new Error("Account not found");
            e.status = 401;
            throw e;
        }

        if (!account.roles) {
            const e = new Error("Tài khoản không có quyền truy cập");
            e.status = 403;
            throw e;
        }

        const role = await Role.findById(account.roles).lean();
        if (!role || role.deleted) {
            const e = new Error("Tài khoản không có quyền truy cập");
            e.status = 403;
            throw e;
        }

        const permissions = Array.isArray(role.permission) ? role.permission : [];

        req.user = {
            id: String(account._id),
            email: account.email,
            fullName: account.fullname || "",
            roleId: role._id.toString(),
            roleName: role.name || "",
            permissions,
        };

        next();
    } catch (err) {
        //lỗi chưa có status 
        if (!err.status) {
            err.status = 401;
            err.message = "Unauthorized";
        }
        next(err);
    }
}

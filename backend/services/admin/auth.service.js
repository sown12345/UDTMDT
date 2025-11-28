import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import Account from "../../models/accounts.model.js";
import Role from "../../models/roles.model.js";

export async function adminLogin({ email, password }) {
    const acc = await Account.findOne({ email, deleted: false }).lean();
    if (!acc) {
        const e = new Error("Email không tồn tại");
        e.status = 400;
        throw e;
    }

    const match = await bcrypt.compare(password, acc.password || "");
    if (!match) {
        const e = new Error("Mật khẩu không đúng");
        e.status = 400;
        throw e;
    }

    if (!acc.roles) {
        const e = new Error("Tài khoản không có quyền truy cập");
        e.status = 403;
        throw e;
    }

    const role = await Role.findById(acc.roles).lean();
    if (!role || role.deleted) {
        const e = new Error("Tài khoản không có quyền truy cập");
        e.status = 403;
        throw e;
    }

    const payload = {
        _id: acc._id,
        accountId: acc._id,
        email: acc.email,
        roles: acc.roles,
    };

    const token = jwt.sign(
        payload,
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );

    return {
        token,
        account: {
            _id: acc._id,
            email: acc.email,
            fullName: acc.fullname || "",
            roles: acc.roles,
            roleName: role.name || "",
            permissions: Array.isArray(role.permission) ? role.permission : [],
        },
    };
}

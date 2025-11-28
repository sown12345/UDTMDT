import Account from "../../models/accounts.model.js";
import Role from "../../models/roles.model.js";
import bcrypt from "bcryptjs";
import { ok, notFound } from "./_utils.js";

export async function listAccounts({ search = "", status, roles, sort = "-createdAt" } = {}) {
    const cond = { deleted: false };

    if (status) cond.status = status;
    if (roles) cond.roles = roles;

    if (search) {
        cond.$or = [
            { email: { $regex: search, $options: "i" } },
            { fullname: { $regex: search, $options: "i" } },
            { username: { $regex: search, $options: "i" } },
        ];
    }

    const items = await Account.find(cond)
        .sort(sort)
        .populate({ path: "roles", model: Role })
        .lean();

    return ok(items, { total: items.length });
}

export async function getAccountById(id) {
    const doc = await Account.findById(id)
        .populate({ path: "roles", model: Role });

    if (!doc || doc.deleted) notFound("Account");
    return doc;
}


export async function createAccount(payload) {
    const exists = await Account.findOne({ email: payload.email });
    if (exists) {
        const e = new Error("Email đã tồn tại");
        e.status = 400;
        throw e;
    }

    const hash = await bcrypt.hash(payload.password || "123456", 10);

    const data = {
        ...payload,
        password: hash,
    };

    if (payload.fullName) {
        data.fullname = payload.fullName;
        delete data.fullName;
    }

    const doc = await Account.create(data);
    return doc;
}


export async function updateAccount(id, payload) {
    const data = { ...payload };

    if (data.password) {
        data.password = await bcrypt.hash(data.password, 10);
    }

    if (data.fullName) {
        data.fullname = data.fullName;
        delete data.fullName;
    }

    const doc = await Account.findByIdAndUpdate(id, data, { new: true });
    if (!doc) notFound("Account");
    return doc;
}

export async function softDeleteAccount(id) {
    const doc = await Account.findByIdAndUpdate(
        id,
        { deleted: true },
        { new: true }
    );
    if (!doc) notFound("Account");
    return doc;
}

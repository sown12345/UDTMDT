import Role from "../../models/roles.model.js";
import { ok, notFound } from "./_utils.js";

export async function listRoles({ search = "", sort = "-createdAt" } = {}) {
    const cond = { deleted: false };
    if (search) cond.name = { $regex: search, $options: "i" };

    const items = await Role.find(cond).sort(sort).lean();
    return ok(items, { total: items.length });
}

export async function createRole(payload) {
    const exists = await Role.findOne({ name: payload.name, deleted: false });
    if (exists) { const e = new Error("Role đã tồn tại"); e.status = 400; throw e; }
    return Role.create(payload);
}

export async function updateRole(id, payload) {
    const doc = await Role.findByIdAndUpdate(id, payload, { new: true });
    if (!doc) notFound("Role");
    return doc;
}

export async function softDeleteRole(id) {
    const doc = await Role.findByIdAndUpdate(id, { deleted: true }, { new: true });
    if (!doc) notFound("Role");
    return doc;
}

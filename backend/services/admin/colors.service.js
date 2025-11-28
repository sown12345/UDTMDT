import ColorProduct from "../../models/colorProduct.model.js";
import { ok, notFound } from "./_utils.js";

export async function listColors({ search = "", sort = "-createdAt" } = {}) {
    const cond = { deleted: false };
    if (search) cond.name = { $regex: search, $options: "i" };

    const items = await ColorProduct.find(cond).sort(sort).lean();
    return ok(items, { total: items.length });
}

export async function createColor(payload) {
    // tuỳ schema, bạn có thể validate theo code/name
    const exists = await ColorProduct.findOne({ code: payload.code, deleted: false });
    if (exists) { const e = new Error("Màu đã tồn tại"); e.status = 400; throw e; }
    return ColorProduct.create(payload);
}

export async function updateColor(id, payload) {
    const doc = await ColorProduct.findByIdAndUpdate(id, payload, { new: true });
    if (!doc) notFound("Color");
    return doc;
}

export async function softDeleteColor(id) {
    const doc = await ColorProduct.findByIdAndUpdate(id, { deleted: true }, { new: true });
    if (!doc) notFound("Color");
    return doc;
}

import SizeProduct from "../../models/sizeProduct.model.js";
import { ok, notFound } from "./_utils.js";

export async function listSizes({ search = "", sort = "-createdAt" } = {}) {
    const cond = { deleted: false };
    if (search) cond.name = { $regex: search, $options: "i" };

    const items = await SizeProduct.find(cond).sort(sort).lean();
    return ok(items, { total: items.length });
}

export async function createSize(payload) {
    const exists = await SizeProduct.findOne({ name: payload.name, deleted: false });
    if (exists) { const e = new Error("Size đã tồn tại"); e.status = 400; throw e; }
    return SizeProduct.create(payload);
}

export async function updateSize(id, payload) {
    const doc = await SizeProduct.findByIdAndUpdate(id, payload, { new: true });
    if (!doc) notFound("Size");
    return doc;
}

export async function softDeleteSize(id) {
    const doc = await SizeProduct.findByIdAndUpdate(id, { deleted: true }, { new: true });
    if (!doc) notFound("Size");
    return doc;
}

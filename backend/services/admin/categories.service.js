import ProductCategory from "../../models/productsCategories.model.js";
import { ok, notFound } from "./_utils.js";

export async function listCategories({ search = "", status, sort = "-createdAt" } = {}) {
    const cond = { deleted: false };
    if (status) cond.status = status;
    if (search) cond.name = { $regex: search, $options: "i" };

    const items = await ProductCategory.find(cond).sort(sort).lean();
    return ok(items, { total: items.length });
}

export async function createCategory(payload) {
    const exists = await ProductCategory.findOne({ name: payload.name, deleted: false });
    if (exists) { const e = new Error("Danh mục đã tồn tại"); e.status = 400; throw e; }
    return ProductCategory.create(payload);
}

export async function updateCategory(id, payload) {
    const doc = await ProductCategory.findByIdAndUpdate(id, payload, { new: true });
    if (!doc) notFound("Category");
    return doc;
}

export async function softDeleteCategory(id) {
    const doc = await ProductCategory.findByIdAndUpdate(id, { deleted: true }, { new: true });
    if (!doc) notFound("Category");
    return doc;
}

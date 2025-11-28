import ProductCategory from "../../models/productsCategories.model.js";
import { ok } from "./_utils.js";

// Danh mục cho menu/filter
export async function listCategories({ search = "", sort = "name" } = {}) {
    const cond = { deleted: false };
    if (search) cond.name = { $regex: search, $options: "i" };
    const items = await ProductCategory.find(cond).sort(sort).lean();
    return ok(items, { total: items.length });
}

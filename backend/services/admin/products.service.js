import Product from "../../models/products.model.js";
import ProductItem from "../../models/product-items.model.js";
import ProductCategory from "../../models/productsCategories.model.js";
import ProductAsset from "../../models/productAssets.model.js";
import ColorProduct from "../../models/colorProduct.model.js";
import SizeProduct from "../../models/sizeProduct.model.js";
import { ok, notFound } from "./_utils.js";

export async function listProducts({ search = "", status, categoryId, sort = "-createdAt" } = {}) {
    const cond = { deleted: false };
    if (status) cond.status = status;
    if (categoryId) cond.categoryId = categoryId;
    if (search) {
        cond.$or = [
            { name: { $regex: search, $options: "i" } },
            { slug: { $regex: search, $options: "i" } },
            { sku: { $regex: search, $options: "i" } },
        ];
    }

    const items = await Product.find(cond).sort(sort).lean();
    return ok(items, { total: items.length });
}

export async function getProductDetail(id) {
    const prod = await Product.findById(id);
    if (!prod || prod.deleted) notFound("Product");

    const [items, assets] = await Promise.all([
        ProductItem.find({ productId: prod._id, deleted: false }),
        ProductAsset.find({ productId: prod._id, deleted: false }).populate("assetId"),
    ]);
    return { product: prod, variants: items, assets };
}

export async function createProduct(payload) {
    // payload: { name, slug, sku, description, price, categoryId, gender, status, ... }
    const exists = await Product.findOne({ slug: payload.slug, deleted: false });
    if (exists) { const e = new Error("Slug đã tồn tại"); e.status = 400; throw e; }
    const doc = await Product.create(payload);
    return doc;
}

export async function updateProduct(id, payload) {
    const doc = await Product.findByIdAndUpdate(id, payload, { new: true });
    if (!doc) notFound("Product");
    return doc;
}

export async function softDeleteProduct(id) {
    const doc = await Product.findByIdAndUpdate(id, { deleted: true }, { new: true });
    if (!doc) notFound("Product");
    await ProductItem.updateMany({ productId: id }, { deleted: true });
    await ProductAsset.updateMany({ productId: id }, { deleted: true });
    return doc;
}

export async function upsertVariant({ productId, colorId, sizeId, stock = 0, extra = {} }) {
    const [color, size] = await Promise.all([
        ColorProduct.findById(colorId).lean(),
        SizeProduct.findById(sizeId).lean()
    ]);
    if (!color || color.deleted) { const e = new Error("Color không tồn tại"); e.status = 400; throw e; }
    if (!size || size.deleted) { const e = new Error("Size không tồn tại"); e.status = 400; throw e; }

    const doc = await ProductItem.findOneAndUpdate(
        { productId, colorId, sizeId },
        { productId, colorId, sizeId, stock, ...extra },
        { upsert: true, new: true }
    );
    return doc;
}

export async function adjustStock(itemId, delta) {
    const doc = await ProductItem.findById(itemId);
    if (!doc || doc.deleted) notFound("ProductItem");
    doc.stock = Math.max(0, (parseInt(doc.stock) || 0) + parseInt(delta));
    await doc.save();
    return doc;
}

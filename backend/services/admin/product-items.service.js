import ProductItem from "../../models/product-items.model.js";
import Product from "../../models/products.model.js";
import ColorProduct from "../../models/colorProduct.model.js";
import SizeProduct from "../../models/sizeProduct.model.js";
import { ok, notFound } from "./_utils.js";

export async function listProductItems({ productId, color, size, status, search = "", sort = "-createdAt" } = {}) {
    const cond = { deleted: false };
    if (productId) cond.productId = productId;
    if (color) cond.color = color;
    if (size) cond.size = size;
    if (status) cond.status = status;
    if (search) cond.sku = { $regex: search, $options: "i" };

    const items = await ProductItem.find(cond).sort(sort).lean();
    return ok(items, { total: items.length });
}

export async function getProductItem(id) {
    const doc = await ProductItem.findById(id).lean();
    if (!doc || doc.deleted) notFound("ProductItem");
    return doc;
}

export async function createProductItem(payload) {
    // payload: { productId, color, size, sku?, stock? ... }
    const [prod, colorDoc, sizeDoc] = await Promise.all([
        Product.findById(payload.productId).lean(),
        ColorProduct.findById(payload.color).lean(),
        SizeProduct.findById(payload.size).lean(),
    ]);
    if (!prod || prod.deleted) { const e = new Error("Product không tồn tại"); e.status = 400; throw e; }
    if (!colorDoc || colorDoc.deleted) { const e = new Error("Color không tồn tại"); e.status = 400; throw e; }
    if (!sizeDoc || sizeDoc.deleted) { const e = new Error("Size không tồn tại"); e.status = 400; throw e; }

    const dup = await ProductItem.findOne({
        productId: payload.productId,
        color: payload.color,
        size: payload.size,
        deleted: false,
    });
    if (dup) { const e = new Error("Biến thể đã tồn tại (product/color/size)"); e.status = 400; throw e; }

    const doc = await ProductItem.create({ ...payload, stock: payload.stock ?? 0 });
    return doc;
}

export async function updateProductItem(id, payload) {
    const doc = await ProductItem.findByIdAndUpdate(id, payload, { new: true });
    if (!doc) notFound("ProductItem");
    return doc;
}

export async function upsertProductItem({ productId, color, size, stock = 0, ...extra }) {
    const [prod, colorDoc, sizeDoc] = await Promise.all([
        Product.findById(productId).lean(),
        ColorProduct.findById(color).lean(),
        SizeProduct.findById(size).lean(),
    ]);
    if (!prod || prod.deleted) { const e = new Error("Product không tồn tại"); e.status = 400; throw e; }
    if (!colorDoc || colorDoc.deleted) { const e = new Error("Color không tồn tại"); e.status = 400; throw e; }
    if (!sizeDoc || sizeDoc.deleted) { const e = new Error("Size không tồn tại"); e.status = 400; throw e; }

    const doc = await ProductItem.findOneAndUpdate(
        { productId, color, size },
        { productId, color, size, stock, ...extra },
        { upsert: true, new: true }
    );
    return doc;
}

export async function removeProductItem(id) {
    const doc = await ProductItem.findByIdAndUpdate(id, { deleted: true }, { new: true });
    if (!doc) notFound("ProductItem");
    return doc;
}

import Product from "../../models/products.model.js";
import ProductItem from "../../models/product-items.model.js";
import ProductAsset from "../../models/productAssets.model.js";
import Asset from "../../models/assets.model.js";
import ColorProduct from "../../models/colorProduct.model.js";
import SizeProduct from "../../models/sizeProduct.model.js";
import { ok, notFound } from "./_utils.js";

export async function listProducts({ search = "", categoryId, gender, status, sort = "-createdAt" } = {}) {
    const cond = { deleted: false };
    if (categoryId) cond.categoryId = categoryId;
    if (gender) cond.gender = gender;
    if (status) cond.status = status;
    if (search) cond.$or = [
        { name: { $regex: search, $options: "i" } },
        { slug: { $regex: search, $options: "i" } },
        { sku: { $regex: search, $options: "i" } },
    ];

    const items = await Product.find(cond).sort(sort).lean();
    // gắn thumbnail nếu có
    const ids = items.map(x => x._id);
    const pas = await ProductAsset.find({ productId: { $in: ids }, deleted: false, isThumbnail: true })
        .populate("assetId").lean();
    const thumbMap = new Map(pas.map(pa => [String(pa.productId), pa.assetId?.url]));
    const result = items.map(p => ({ ...p, thumbnail: thumbMap.get(String(p._id)) || null }));

    return ok(result, { total: result.length });
}

// Chi tiết sản phẩm + biến thể + asset
export async function getProductDetail(productId) {
    const prod = await Product.findById(productId).lean();
    if (!prod || prod.deleted) notFound("Product");

    const [variants, links] = await Promise.all([
        ProductItem.find({ productId: prod._id, deleted: false })
            .populate("colorId").populate("sizeId").lean(),
        ProductAsset.find({ productId: prod._id, deleted: false }).populate("assetId").lean(),
    ]);

    const assets = links.map(x => x.assetId).filter(Boolean);
    return { product: prod, variants, assets };
}

// Lấy biến thể theo product (để chọn màu/size nhanh)
export async function listVariants(productId) {
    const items = await ProductItem.find({ productId, deleted: false })
        .populate("colorId").populate("sizeId").lean();
    return ok(items, { total: items.length });
}

// Lấy danh sách màu/size (cho UI filter/chọn nhanh)
export async function listColors() {
    const items = await ColorProduct.find({ deleted: false }).sort("name").lean();
    return ok(items, { total: items.length });
}
export async function listSizes() {
    const items = await SizeProduct.find({ deleted: false }).sort("name").lean();
    return ok(items, { total: items.length });
}

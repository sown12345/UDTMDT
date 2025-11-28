import Asset from "../../models/assets.model.js";
import ProductAsset from "../../models/productAssets.model.js";
import { ok, notFound } from "./_utils.js";

export async function listAssets({ search = "", productId, sort = "-createdAt" } = {}) {
    const cond = { deleted: false };
    if (search) {
        cond.$or = [
            { filename: { $regex: search, $options: "i" } },
            { path: { $regex: search, $options: "i" } },
        ];
    }
    const items = await Asset.find(cond).sort(sort).lean();
    return ok(items, { total: items.length });
}

export async function createAsset(payload) {
    const doc = await Asset.create(payload);
    return doc;
}

export async function attachAssetToProduct({ productId, assetsId, isThumbnail = false, type = "IMAGE" }) {
    // Chú ý field nối là assetsId (đúng theo model)
    const link = await ProductAsset.findOneAndUpdate(
        { productId, assetsId },
        { productId, assetsId, isThumbnail, type },
        { upsert: true, new: true }
    );
    return link;
}

export async function removeAsset(id) {
    const doc = await Asset.findByIdAndUpdate(id, { deleted: true }, { new: true });
    if (!doc) notFound("Asset");
    await ProductAsset.updateMany({ assetsId: id }, { deleted: true }); // <- assetsId
    return doc;
}

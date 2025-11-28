import Asset from "../../models/assets.model.js";
import ProductAsset from "../../models/productAssets.model.js";

import {
    listAssets as listAssetsService,
    createAsset as createAssetService,
    attachAssetToProduct as attachAssetToProductService,
    removeAsset as removeAssetService,
} from "../../services/admin/assets.service.js";

export async function list(req, res, next) {
    try {
        const { search = "", productId, sort = "-createdAt" } = req.query || {};
        const out = await listAssetsService({ search, productId, sort });
        return res.status(200).json({ success: true, data: out.data ?? out, meta: out.meta });
    } catch (err) {
        next(err);
    }
}


export async function upload(req, res, next) {
    try {
        const { productId, isThumbnail } = req.body || {};
        const uploads = Array.isArray(req.body?.uploads) ? req.body.uploads : [];

        if (!uploads.length) {
            const e = new Error("Không có file hợp lệ để tạo Asset");
            e.status = 400;
            throw e;
        }

        // Tạo Asset từ danh sách uploads (theo model: { filename, path, type })
        const createdAssets = [];
        for (const u of uploads) {
            const payload = {
                filename: u.original_filename || u.public_id || "unnamed",
                path: u.secure_url,
                type: u.resource_type || "image",
            };
            const doc = await createAssetService(payload);
            createdAssets.push(doc);
        }

        // Nếu có productId thì gắn link vào ProductAssets (field assetsId theo model)
        if (productId) {
            await Promise.all(
                createdAssets.map((a, idx) =>
                    attachAssetToProductService({
                        productId,
                        assetsId: a._id, // CHÚ Ý: assetsId (phù hợp model productAssets)
                        isThumbnail: !!isThumbnail,
                        type: "IMAGE",
                        position: idx,
                    })
                )
            );
        }

        return res.status(201).json({
            success: true,
            data: createdAssets,
            attachedToProduct: !!productId,
        });
    } catch (err) {
        next(err);
    }
}

export async function attach(req, res, next) {
    try {
        const { productId, assetsId, isThumbnail = false, type = "IMAGE", position } = req.body || {};
        if (!productId || !assetsId) {
            const e = new Error("Thiếu productId hoặc assetsId");
            e.status = 400;
            throw e;
        }

        const link = await attachAssetToProductService({ productId, assetsId, isThumbnail, type, position });
        return res.status(200).json({ success: true, data: link });
    } catch (err) {
        next(err);
    }
}

/**
 *DELETE /admin/assets/:id
 * - Đánh dấu xóa Asset và soft-delete các liên kết ProductAssets
 */
export async function remove(req, res, next) {
    try {
        const { id } = req.params;
        const doc = await removeAssetService(id);
        return res.status(200).json({ success: true, data: doc });
    } catch (err) {
        next(err);
    }
}

/**
 * GET /admin/assets/:id
 * - Lấy chi tiết asset + (tùy chọn) các liên kết product
 */
export async function detail(req, res, next) {
    try {
        const { id } = req.params;
        const doc = await Asset.findOne({ _id: id, deleted: false }).lean();
        if (!doc) {
            const e = new Error("Asset không tồn tại");
            e.status = 404;
            throw e;
        }

        // Lấy link tới product (nếu cần cho UI quản trị)
        const links = await ProductAsset.find({ assetsId: id, deleted: false }).select("-__v").lean();

        return res.status(200).json({
            success: true,
            data: { asset: doc, products: links },
        });
    } catch (err) {
        next(err);
    }
}

/**
 * PATCH /admin/assets/:id
 * Body: { filename?, path?, type? }
 * - Cập nhật thông tin cơ bản của Asset (nếu cần)
 */
export async function update(req, res, next) {
    try {
        const { id } = req.params;
        const { filename, path, type } = req.body || {};
        const doc = await Asset.findOneAndUpdate(
            { _id: id, deleted: false },
            { $set: { ...(filename && { filename }), ...(path && { path }), ...(type && { type }) } },
            { new: true }
        ).lean();

        if (!doc) {
            const e = new Error("Asset không tồn tại");
            e.status = 404;
            throw e;
        }

        return res.status(200).json({ success: true, data: doc });
    } catch (err) {
        next(err);
    }
}

export default {
    list,
    upload,
    attach,
    remove,
    detail,
    update,
};

import Review from "../../models/reviews.model.js";

function toInt(v, def) {
    const n = parseInt(v);
    return Number.isFinite(n) && n > 0 ? n : def;
}

export const AdminReviewsService = {
    async list({ page = 1, limit = 20, productId, customerId } = {}) {
        const p = toInt(page, 1);
        const l = Math.min(100, toInt(limit, 20));

        const where = { is_deleted: { $ne: true } };
        if (productId) where.product_id = productId;
        if (customerId) where.customer_id = customerId;

        const [items, total] = await Promise.all([
            Review.find(where)
                .sort({ createdAt: -1 })
                .skip((p - 1) * l)
                .limit(l)
                .lean(),
            Review.countDocuments(where),
        ]);

        return { items, total, page: p, limit: l };
    },

    async remove(id) {
        const updated = await Review.findOneAndUpdate(
            { _id: id, is_deleted: { $ne: true } },
            { $set: { is_deleted: true, updatedAt: new Date() } },
            { new: true }
        ).lean();

        if (!updated) {
            const e = new Error("Review not found");
            e.status = 404;
            throw e;
        }
        return { ok: true };
    },
};

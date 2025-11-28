import Review from "../../models/reviews.model.js";
import Product from "../../models/products.model.js";
import { ok, notFound } from "./_utils.js";

// Lấy review của 1 product (không phân trang)
export async function listReviews(productId, { sort = "-createdAt" } = {}) {
    const items = await Review.find({ productId, deleted: false }).sort(sort).lean();
    return ok(items, { total: items.length });
}

// Tạo review (đơn giản: không ràng buộc đã mua hàng; nếu cần, bạn thêm check đã đặt hàng)
export async function createReview(customerId, { productId, rating, comment }) {
    const prod = await Product.findById(productId).lean();
    if (!prod || prod.deleted) notFound("Product");

    const doc = await Review.create({
        productId,
        customerId,
        rating: Number(rating || 0),
        comment: comment || "",
    });
    return doc;
}

import { asyncHandler } from "../../middlewares/asyncHandler.js";
import { ClientReviewsService } from "../../services/client/index.js";

// GET /client/reviews/:productId
export const listByProduct = asyncHandler(async (req, res) => {
    const data = await ClientReviewsService.listReviews(req.params.productId, req.query);
    res.json(data);
});

// POST /client/reviews  (cần checkLoginCustomer)
// body: { productId, rating, comment }
export const create = asyncHandler(async (req, res) => {
    const customerId = req.user?._id;
    const doc = await ClientReviewsService.createReview(customerId, req.body);
    res.status(201).json(doc);
});

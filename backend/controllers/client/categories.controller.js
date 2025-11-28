import { asyncHandler } from "../../middlewares/asyncHandler.js";
import { ClientCategoriesService } from "../../services/client/index.js";

// GET /client/categories
export const list = asyncHandler(async (req, res) => {
    const data = await ClientCategoriesService.listCategories(req.query);
    res.json(data);
});

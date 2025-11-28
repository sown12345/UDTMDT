import { asyncHandler } from "../../middlewares/asyncHandler.js";
import { CategoriesService } from "../../services/admin/index.js";

export const list = asyncHandler(async (req, res) => {
    const data = await CategoriesService.listCategories(req.query);
    res.json(data);
});

export const create = asyncHandler(async (req, res) => {
    const doc = await CategoriesService.createCategory(req.body);
    res.status(201).json(doc);
});

export const update = asyncHandler(async (req, res) => {
    const doc = await CategoriesService.updateCategory(req.params.id, req.body);
    res.json(doc);
});

export const remove = asyncHandler(async (req, res) => {
    const doc = await CategoriesService.softDeleteCategory(req.params.id);
    res.json(doc);
});

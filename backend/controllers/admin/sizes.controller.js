import { asyncHandler } from "../../middlewares/asyncHandler.js";
import { SizesService } from "../../services/admin/index.js";

export const list = asyncHandler(async (req, res) => {
    const data = await SizesService.listSizes(req.query);
    res.json(data);
});

export const create = asyncHandler(async (req, res) => {
    const doc = await SizesService.createSize(req.body);
    res.status(201).json(doc);
});

export const update = asyncHandler(async (req, res) => {
    const doc = await SizesService.updateSize(req.params.id, req.body);
    res.json(doc);
});

export const remove = asyncHandler(async (req, res) => {
    const doc = await SizesService.softDeleteSize(req.params.id);
    res.json(doc);
});

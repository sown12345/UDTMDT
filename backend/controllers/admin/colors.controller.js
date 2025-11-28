import { asyncHandler } from "../../middlewares/asyncHandler.js";
import { ColorsService } from "../../services/admin/index.js";

export const list = asyncHandler(async (req, res) => {
    const data = await ColorsService.listColors(req.query);
    res.json(data);
});

export const create = asyncHandler(async (req, res) => {
    const doc = await ColorsService.createColor(req.body);
    res.status(201).json(doc);
});

export const update = asyncHandler(async (req, res) => {
    const doc = await ColorsService.updateColor(req.params.id, req.body);
    res.json(doc);
});

export const remove = asyncHandler(async (req, res) => {
    const doc = await ColorsService.softDeleteColor(req.params.id);
    res.json(doc);
});

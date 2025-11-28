import { asyncHandler } from "../../middlewares/asyncHandler.js";
import { RolesService } from "../../services/admin/index.js";

export const list = asyncHandler(async (req, res) => {
    const data = await RolesService.listRoles(req.query);
    res.json(data);
});

export const create = asyncHandler(async (req, res) => {
    const doc = await RolesService.createRole(req.body);
    res.status(201).json(doc);
});

export const update = asyncHandler(async (req, res) => {
    const doc = await RolesService.updateRole(req.params.id, req.body);
    res.json(doc);
});

export const remove = asyncHandler(async (req, res) => {
    const doc = await RolesService.softDeleteRole(req.params.id);
    res.json(doc);
});

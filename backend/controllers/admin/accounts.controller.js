import { asyncHandler } from "../../middlewares/asyncHandler.js";
import { AccountsService } from "../../services/admin/index.js";

export const list = asyncHandler(async (req, res) => {
    const data = await AccountsService.listAccounts(req.query);
    res.json(data);
});

export const detail = asyncHandler(async (req, res) => {
    const doc = await AccountsService.getAccountById(req.params.id);
    res.json(doc);
});

export const create = asyncHandler(async (req, res) => {
    const doc = await AccountsService.createAccount(req.body);
    res.status(201).json(doc);
});

export const update = asyncHandler(async (req, res) => {
    const doc = await AccountsService.updateAccount(req.params.id, req.body);
    res.json(doc);
});

export const remove = asyncHandler(async (req, res) => {
    const doc = await AccountsService.softDeleteAccount(req.params.id);
    res.json(doc);
});

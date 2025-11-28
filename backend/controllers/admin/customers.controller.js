import { ah, ok } from "../_helpers.js";
import customersService from "../../services/admin/customers.service.js";

export const list = ah(async (req, res) => {
    const { q, page = 1, limit = 20, sort = "-createdAt" } = req.query;
    ok(res, await customersService.list({ q, page, limit, sort }));
});

export const detail = ah(async (req, res) => ok(res, await customersService.getById(req.params.id)));

export const update = ah(async (req, res) => {
    ok(res, await customersService.updateCustomer(req.params.id, { ...req.body, updatedBy: req.user?._id }));
});

export const remove = ah(async (req, res) => {
    ok(res, await customersService.remove(req.params.id, { deletedBy: req.user?._id }));
});

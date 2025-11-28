import { ah, ok } from "../_helpers.js";
import customersService from "../../services/client/customers.service.js";

export const profile = ah(async (req, res) => ok(res, await customersService.getById(req.user._id)));

export const updateProfile = ah(async (req, res) => {
    ok(res, await customersService.update(req.user._id, req.body));
});

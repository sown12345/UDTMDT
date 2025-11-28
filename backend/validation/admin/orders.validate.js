// validations/admin/orders.validate.js
import { ensureObjectId, normalizePaginate, ensureInEnum } from "../common.js";
import { STATUS_ORDER } from "../../constants/enum.js";

export function listQuery(req, _res, next) {
    try {
        const { page, limit } = normalizePaginate(req.query);
        req.query.page = page; req.query.limit = limit;
        if (req.query.status) ensureInEnum(req.query.status, Object.values(STATUS_ORDER), "status");
        if (req.query.customerId) ensureObjectId(req.query.customerId, "customerId");
        next();
    } catch (e) { next(e); }
}

export function updateStatus(req, _res, next) {
    try {
        ensureObjectId(req.params.id);
        ensureInEnum(req.body.status, Object.values(STATUS_ORDER), "status");
        next();
    } catch (e) { next(e); }
}

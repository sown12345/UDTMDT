// validations/admin/products.validate.js
import { normalizePaginate, ensureObjectId, ensureInEnum } from "../common.js";
import { STATUS } from "../../constants/enum.js";

export function listQuery(req, _res, next) {
    try {
        const { page, limit } = normalizePaginate(req.query);
        req.query.page = page; req.query.limit = limit;

        if (req.query.status) ensureInEnum(req.query.status, Object.values(STATUS), "status");
        if (req.query.categoryId) ensureObjectId(req.query.categoryId, "categoryId");
        next();
    } catch (e) { next(e); }
}

export function getById(req, _res, next) {
    try { ensureObjectId(req.params.id); next(); } catch (e) { next(e); }
}

export function createBody(req, _res, next) {
    try {
        const { name, price } = req.body;
        if (!name || !String(name).trim()) { const e = new Error("name is required"); e.status = 400; throw e; }
        if (price != null && isNaN(Number(price))) { const e = new Error("price must be a number"); e.status = 400; throw e; }
        next();
    } catch (e) { next(e); }
}

export function updateBody(req, _res, next) {
    try {
        if (req.params?.id) ensureObjectId(req.params.id);
        const { price } = req.body;
        if (price != null && isNaN(Number(price))) { const e = new Error("price must be a number"); e.status = 400; throw e; }
        next();
    } catch (e) { next(e); }
}

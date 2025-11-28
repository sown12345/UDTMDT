// validations/admin/productItems.validate.js
import { ensureObjectId } from "../common.js";

export function addItemBody(req, _res, next) {
    try {
        ensureObjectId(req.params.productId, "productId");
        const { colorId, sizeId, price, stock } = req.body;
        if (colorId) ensureObjectId(colorId, "colorId");
        if (sizeId) ensureObjectId(sizeId, "sizeId");
        if (price == null || isNaN(Number(price))) { const e = new Error("price required"); e.status = 400; throw e; }
        if (stock == null || isNaN(Number(stock))) { const e = new Error("stock required"); e.status = 400; throw e; }
        next();
    } catch (e) { next(e); }
}

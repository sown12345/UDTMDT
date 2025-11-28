import { Router } from "express";
import checkLoginAdmin from "../../middlewares/checkLoginAdmin.js";
import authorize from "../../middlewares/authorize.js";
import { PERMS } from "../../constants/perms.js";
import * as ctrl from "../../controllers/admin/products.controller.js";

const r = Router();
r.use(checkLoginAdmin);

r.get("/", authorize(PERMS.PRODUCT_READ), ctrl.list);
r.get("/:id", authorize(PERMS.PRODUCT_READ), ctrl.detail);
r.post("/", authorize(PERMS.PRODUCT_CREATE), ctrl.create);
r.patch("/:id", authorize(PERMS.PRODUCT_UPDATE), ctrl.update);
r.delete("/:id", authorize(PERMS.PRODUCT_DELETE), ctrl.remove);

// variants & stock (nếu còn giữ ở đây)
r.post("/variants/upsert", authorize([PERMS.PRODUCT_ITEM_CREATE, PERMS.PRODUCT_ITEM_UPDATE], "any"), ctrl.upsertVariant);
r.patch("/variants/:itemId/stock", authorize(PERMS.PRODUCT_ITEM_STOCK), ctrl.adjustStock);

export default r;

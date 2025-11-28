import { Router } from "express";
import checkLoginAdmin from "../../middlewares/checkLoginAdmin.js";
import authorize from "../../middlewares/authorize.js";
import { PERMS } from "../../constants/perms.js";
import * as ctrl from "../../controllers/admin/product-items.controller.js";

const r = Router();
r.use(checkLoginAdmin);

r.get("/", authorize(PERMS.PRODUCT_ITEM_READ), ctrl.list);
r.get("/:id", authorize(PERMS.PRODUCT_ITEM_READ), ctrl.detail);
r.post("/", authorize(PERMS.PRODUCT_ITEM_CREATE), ctrl.create);
r.patch("/:id", authorize(PERMS.PRODUCT_ITEM_UPDATE), ctrl.update);
r.delete("/:id", authorize(PERMS.PRODUCT_ITEM_DELETE), ctrl.remove);

r.patch("/:id/stock", authorize(PERMS.PRODUCT_ITEM_STOCK), ctrl.adjustStock);
r.post("/upsert", authorize([PERMS.PRODUCT_ITEM_CREATE, PERMS.PRODUCT_ITEM_UPDATE], "any"), ctrl.upsert);

export default r;

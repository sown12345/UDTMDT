import { Router } from "express";
import checkLoginAdmin from "../../middlewares/checkLoginAdmin.js";
import authorize from "../../middlewares/authorize.js";
import { PERMS } from "../../constants/perms.js";
import * as ctrl from "../../controllers/admin/orders.controller.js";

const r = Router();
r.use(checkLoginAdmin);

r.get("/", authorize(PERMS.ORDER_READ), ctrl.list);
r.get("/:id", authorize(PERMS.ORDER_READ), ctrl.detail);
r.patch("/:id/status", authorize(PERMS.ORDER_UPDATE), ctrl.updateStatus);
r.delete("/:id", authorize(PERMS.ORDER_DELETE), ctrl.remove);

export default r;

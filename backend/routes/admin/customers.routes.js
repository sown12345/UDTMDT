import { Router } from "express";
import * as ctrl from "../../controllers/admin/customers.controller.js";
import { checkLoginAdmin } from "../../middlewares/checkLoginAdmin.js";
import { requirePerm } from "../../middlewares/requirePerm.js";
import { PERMS } from "../../constants/perms.js";

const r = Router();
r.use(checkLoginAdmin);

r.get("/", requirePerm(PERMS.CUSTOMER_READ), ctrl.list);
r.get("/:id", requirePerm(PERMS.CUSTOMER_READ), ctrl.detail);
r.patch("/:id", requirePerm(PERMS.CUSTOMER_UPDATE), ctrl.update);
r.delete("/:id", requirePerm(PERMS.CUSTOMER_DELETE), ctrl.remove);

export default r;

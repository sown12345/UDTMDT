import { Router } from "express";
import checkLoginAdmin from "../../middlewares/checkLoginAdmin.js";
import authorize from "../../middlewares/authorize.js";
import { PERMS } from "../../constants/perms.js";
import * as ctrl from "../../controllers/admin/accounts.controller.js";

const r = Router();
r.use(checkLoginAdmin);

r.get("/", authorize(PERMS.ACCOUNT_READ), ctrl.list);
r.get("/:id", authorize(PERMS.ACCOUNT_READ), ctrl.detail);
r.post("/", authorize(PERMS.ACCOUNT_CREATE), ctrl.create);
r.patch("/:id", authorize(PERMS.ACCOUNT_UPDATE), ctrl.update);
r.delete("/:id", authorize(PERMS.ACCOUNT_DELETE), ctrl.remove);

export default r;

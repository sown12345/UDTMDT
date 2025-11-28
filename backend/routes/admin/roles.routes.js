import { Router } from "express";
import checkLoginAdmin from "../../middlewares/checkLoginAdmin.js";
import authorize from "../../middlewares/authorize.js";
import { PERMS } from "../../constants/perms.js";
import * as ctrl from "../../controllers/admin/roles.controller.js";

const r = Router();
r.use(checkLoginAdmin);

r.get("/", authorize(PERMS.ROLE_READ), ctrl.list);
r.post("/", authorize(PERMS.ROLE_CREATE), ctrl.create);
r.patch("/:id", authorize(PERMS.ROLE_UPDATE), ctrl.update);
r.delete("/:id", authorize(PERMS.ROLE_DELETE), ctrl.remove);

export default r;

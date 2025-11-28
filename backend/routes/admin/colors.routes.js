import { Router } from "express";
import checkLoginAdmin from "../../middlewares/checkLoginAdmin.js";
import authorize from "../../middlewares/authorize.js";
import { PERMS } from "../../constants/perms.js";
import * as ctrl from "../../controllers/admin/colors.controller.js";

const r = Router();
r.use(checkLoginAdmin);

r.get("/", authorize(PERMS.COLOR_READ), ctrl.list);
r.post("/", authorize(PERMS.COLOR_CREATE), ctrl.create);
r.patch("/:id", authorize(PERMS.COLOR_UPDATE), ctrl.update);
r.delete("/:id", authorize(PERMS.COLOR_DELETE), ctrl.remove);

export default r;

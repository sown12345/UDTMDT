import { Router } from "express";
import checkLoginAdmin from "../../middlewares/checkLoginAdmin.js";
import authorize from "../../middlewares/authorize.js";
import { PERMS } from "../../constants/perms.js";
import * as ctrl from "../../controllers/admin/categories.controller.js";

const r = Router();
r.use(checkLoginAdmin);

r.get("/", authorize(PERMS.CATEGORY_READ), ctrl.list);
r.post("/", authorize(PERMS.CATEGORY_CREATE), ctrl.create);
r.patch("/:id", authorize(PERMS.CATEGORY_UPDATE), ctrl.update);
r.delete("/:id", authorize(PERMS.CATEGORY_DELETE), ctrl.remove);

export default r;

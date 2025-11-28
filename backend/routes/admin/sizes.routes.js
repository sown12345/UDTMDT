import { Router } from "express";
import checkLoginAdmin from "../../middlewares/checkLoginAdmin.js";
import authorize from "../../middlewares/authorize.js";
import { PERMS } from "../../constants/perms.js";
import * as ctrl from "../../controllers/admin/sizes.controller.js";

const r = Router();
r.use(checkLoginAdmin);

r.get("/", authorize(PERMS.SIZE_READ), ctrl.list);
r.post("/", authorize(PERMS.SIZE_CREATE), ctrl.create);
r.patch("/:id", authorize(PERMS.SIZE_UPDATE), ctrl.update);
r.delete("/:id", authorize(PERMS.SIZE_DELETE), ctrl.remove);

export default r;

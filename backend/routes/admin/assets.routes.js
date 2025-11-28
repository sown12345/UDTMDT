// routes/admin/assets.routes.js
import { Router } from "express";
import checkLoginAdmin from "../../middlewares/checkLoginAdmin.js";
import authorize from "../../middlewares/authorize.js";
import { PERMS } from "../../constants/perms.js";
import * as ctrl from "../../controllers/admin/assets.controller.js";
import validateUploadImage from "../../middlewares/validateUploadImage.js";
import { uploadArray } from "../../middlewares/uploadCloud.middlewares.js";

const r = Router();
r.use(checkLoginAdmin);

r.get("/", authorize(PERMS.ASSET_READ), ctrl.list);

r.post(
    "/upload",
    authorize(PERMS.ASSET_CREATE),
    uploadArray("images"),
    validateUploadImage,
    ctrl.upload
);

r.post("/attach", authorize(PERMS.ASSET_ATTACH), ctrl.attach);
r.delete("/:id", authorize(PERMS.ASSET_DELETE), ctrl.remove);

export default r;

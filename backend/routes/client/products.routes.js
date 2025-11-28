import { Router } from "express";
import * as ctrl from "../../controllers/client/products.controller.js";

const r = Router();

// Public
r.get("/", ctrl.list);
r.get("/:id", ctrl.detail);
r.get("/:id/variants", ctrl.variants);
r.get("/_meta/colors", ctrl.colors);
r.get("/_meta/sizes", ctrl.sizes);

export default r;

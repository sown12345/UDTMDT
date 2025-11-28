import { Router } from "express";
import * as ctrl from "../../controllers/admin/auth.controller.js";

const r = Router();

r.post("/login", ctrl.login);

export default r;

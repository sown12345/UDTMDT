import { Router } from "express";
import * as ctrl from "../../controllers/client/customers.controller.js";
import { checkLoginClient } from "../../middlewares/checkLoginClient.js";

const r = Router();
r.use(checkLoginClient);

r.get("/profile", ctrl.profile);
r.patch("/profile", ctrl.updateProfile);

export default r;

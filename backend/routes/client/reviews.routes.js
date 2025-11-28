import { Router } from "express";
import checkLoginCustomer from "../../middlewares/checkLoginCustomer.js";
import * as ctrl from "../../controllers/client/reviews.controller.js";

const r = Router();

// Public
r.get("/:productId", ctrl.listByProduct);

// Private
r.post("/", checkLoginCustomer, ctrl.create); // body: { productId, rating, comment }

export default r;

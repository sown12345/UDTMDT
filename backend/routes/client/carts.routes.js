import { Router } from "express";
import checkLoginCustomer from "../../middlewares/checkLoginCustomer.js";
import * as ctrl from "../../controllers/client/carts.controller.js";

const r = Router();
r.use(checkLoginCustomer);

// Private
r.get("/", ctrl.getCart);
r.post("/add", ctrl.add);             // body: { productId, productItemId, quantity }
r.patch("/quantity", ctrl.updateQuantity);  // body: { productItemId, quantity }
r.delete("/item", ctrl.removeItem);      // body: { productItemId }
r.delete("/clear", ctrl.clear);

export default r;

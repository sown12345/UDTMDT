import { Router } from "express";
import checkLoginCustomer from "../../middlewares/checkLoginCustomer.js";
import * as ctrl from "../../controllers/client/orders.controller.js";

const r = Router();
r.use(checkLoginCustomer);

// Private
r.post("/create-from-cart", ctrl.createFromCart); // body: { address, note, paymentMethod }
r.get("/", ctrl.myOrders);      // ?status=&sort=
r.get("/:id", ctrl.myOrderDetail);
r.patch("/:id/cancel", ctrl.cancelMyOrder);

export default r;

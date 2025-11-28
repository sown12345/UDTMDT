import { Router } from "express";

import authRoutes from "./auth.routes.js";
import productsRoutes from "./products.routes.js";
import categoriesRoutes from "./categories.routes.js";
import cartsRoutes from "./carts.routes.js";
import ordersRoutes from "./orders.routes.js";
import reviewsRoutes from "./reviews.routes.js";

const r = Router();

r.use("/auth", authRoutes);
r.use("/products", productsRoutes);
r.use("/categories", categoriesRoutes);
r.use("/cart", cartsRoutes);
r.use("/orders", ordersRoutes);
r.use("/reviews", reviewsRoutes);

export default r;

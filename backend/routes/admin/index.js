import { Router } from "express";

import authRoutes from "./auth.routes.js";
import accountsRoutes from "./accounts.routes.js";
import rolesRoutes from "./roles.routes.js";
import categoriesRoutes from "./categories.routes.js";
import colorsRoutes from "./colors.routes.js";
import sizesRoutes from "./sizes.routes.js";
import assetsRoutes from "./assets.routes.js";
import productsRoutes from "./products.routes.js";
import ordersRoutes from "./orders.routes.js";
import productItemsRoutes from "./product-items.routes.js";

const r = Router();

r.use("/auth", authRoutes);
r.use("/accounts", accountsRoutes);
r.use("/roles", rolesRoutes);
r.use("/categories", categoriesRoutes);
r.use("/colors", colorsRoutes);
r.use("/sizes", sizesRoutes);
r.use("/assets", assetsRoutes);
r.use("/products", productsRoutes);
r.use("/orders", ordersRoutes);
r.use("/product-items", productItemsRoutes); // nếu dùng

export default r;

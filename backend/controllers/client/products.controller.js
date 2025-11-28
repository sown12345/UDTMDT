import { asyncHandler } from "../../middlewares/asyncHandler.js";
import { ClientProductsService } from "../../services/client/index.js";

// GET /client/products
export const list = asyncHandler(async (req, res) => {
    const data = await ClientProductsService.listProducts(req.query);
    res.json(data);
});

// GET /client/products/:id
export const detail = asyncHandler(async (req, res) => {
    const data = await ClientProductsService.getProductDetail(req.params.id);
    res.json(data);
});

// GET /client/products/:id/variants
export const variants = asyncHandler(async (req, res) => {
    const data = await ClientProductsService.listVariants(req.params.id);
    res.json(data);
});

// GET /client/products/colors
export const colors = asyncHandler(async (_req, res) => {
    const data = await ClientProductsService.listColors();
    res.json(data);
});

// GET /client/products/sizes
export const sizes = asyncHandler(async (_req, res) => {
    const data = await ClientProductsService.listSizes();
    res.json(data);
});

import { asyncHandler } from "../../middlewares/asyncHandler.js";
import { ProductsService } from "../../services/admin/index.js";

export const list = asyncHandler(async (req, res) => {
    const data = await ProductsService.listProducts(req.query);
    res.json(data);
});

export const detail = asyncHandler(async (req, res) => {
    const data = await ProductsService.getProductDetail(req.params.id);
    res.json(data);
});

export const create = asyncHandler(async (req, res) => {
    const doc = await ProductsService.createProduct(req.body);
    res.status(201).json(doc);
});

export const update = asyncHandler(async (req, res) => {
    const doc = await ProductsService.updateProduct(req.params.id, req.body);
    res.json(doc);
});

export const remove = asyncHandler(async (req, res) => {
    const doc = await ProductsService.softDeleteProduct(req.params.id);
    res.json(doc);
});

export const upsertVariant = asyncHandler(async (req, res) => {
    const doc = await ProductsService.upsertVariant({
        productId: req.body.productId,
        colorId: req.body.colorId,
        sizeId: req.body.sizeId,
        stock: req.body.stock ?? 0,
        extra: req.body.extra ?? {},
    });
    res.json(doc);
});

export const adjustStock = asyncHandler(async (req, res) => {
    const doc = await ProductsService.adjustStock(req.params.itemId, req.body.delta ?? 0);
    res.json(doc);
});

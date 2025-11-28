import { asyncHandler } from "../../middlewares/asyncHandler.js";
import { ProductItemsService } from "../../services/admin/index.js";

export const list = asyncHandler(async (req, res) => {
    const data = await ProductItemsService.listProductItems(req.query);
    res.json(data);
});

export const detail = asyncHandler(async (req, res) => {
    const doc = await ProductItemsService.getProductItemById(req.params.id);
    res.json(doc);
});

export const create = asyncHandler(async (req, res) => {
    const doc = await ProductItemsService.createProductItem(req.body);
    res.status(201).json(doc);
});

export const update = asyncHandler(async (req, res) => {
    const doc = await ProductItemsService.updateProductItem(req.params.id, req.body);
    res.json(doc);
});

export const remove = asyncHandler(async (req, res) => {
    const doc = await ProductItemsService.softDeleteProductItem(req.params.id);
    res.json(doc);
});

export const adjustStock = asyncHandler(async (req, res) => {
    const doc = await ProductItemsService.adjustStock(req.params.id, req.body.delta ?? 0);
    res.json(doc);
});

export const upsert = asyncHandler(async (req, res) => {
    const doc = await ProductItemsService.upsertProductItem({
        productId: req.body.productId,
        colorId: req.body.colorId,
        sizeId: req.body.sizeId,
        stock: req.body.stock ?? 0,
        extra: req.body.extra ?? {},
    });
    res.json(doc);
});

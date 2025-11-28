import { asyncHandler } from "../../middlewares/asyncHandler.js";
import { OrdersService } from "../../services/admin/index.js";

export const list = asyncHandler(async (req, res) => {
    const data = await OrdersService.listOrders(req.query);
    res.json(data);
});

export const detail = asyncHandler(async (req, res) => {
    const doc = await OrdersService.getOrderById(req.params.id);
    res.json(doc);
});

export const updateStatus = asyncHandler(async (req, res) => {
    const doc = await OrdersService.updateOrderStatus(req.params.id, req.body.status);
    res.json(doc);
});

export const remove = asyncHandler(async (req, res) => {
    const doc = await OrdersService.softDeleteOrder(req.params.id);
    res.json(doc);
});

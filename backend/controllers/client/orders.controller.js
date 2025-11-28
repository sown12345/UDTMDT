import { asyncHandler } from "../../middlewares/asyncHandler.js";
import { ClientOrdersService } from "../../services/client/index.js";

// POST /client/orders/create-from-cart
// body: { address, note, paymentMethod }
export const createFromCart = asyncHandler(async (req, res) => {
    const customerId = req.user?._id;
    const out = await ClientOrdersService.createOrderFromCart(customerId, req.body);
    res.status(201).json(out);
});

// GET /client/orders
export const myOrders = asyncHandler(async (req, res) => {
    const customerId = req.user?._id;
    const data = await ClientOrdersService.listMyOrders(customerId, req.query);
    res.json(data);
});

// GET /client/orders/:id
export const myOrderDetail = asyncHandler(async (req, res) => {
    const customerId = req.user?._id;
    const out = await ClientOrdersService.getMyOrder(customerId, req.params.id);
    res.json(out);
});

// PATCH /client/orders/:id/cancel
export const cancelMyOrder = asyncHandler(async (req, res) => {
    const customerId = req.user?._id;
    const out = await ClientOrdersService.cancelMyOrder(customerId, req.params.id);
    res.json(out);
});

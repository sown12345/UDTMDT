import { asyncHandler } from "../../middlewares/asyncHandler.js";
import { ClientCartsService } from "../../services/client/index.js";

// GET /client/cart
export const getCart = asyncHandler(async (req, res) => {
    const customerId = req.user?._id;
    const out = await ClientCartsService.getCart(customerId);
    res.json(out);
});

// POST /client/cart/add
// body: { productId, productItemId, quantity }
export const add = asyncHandler(async (req, res) => {
    const customerId = req.user?._id;
    const out = await ClientCartsService.addToCart(customerId, req.body);
    res.json(out);
});

// PATCH /client/cart/quantity
// body: { productItemId, quantity }
export const updateQuantity = asyncHandler(async (req, res) => {
    const customerId = req.user?._id;
    const out = await ClientCartsService.updateQuantity(customerId, req.body);
    res.json(out);
});

// DELETE /client/cart/item
// body: { productItemId }
export const removeItem = asyncHandler(async (req, res) => {
    const customerId = req.user?._id;
    const out = await ClientCartsService.removeItem(customerId, req.body);
    res.json(out);
});

// DELETE /client/cart/clear
export const clear = asyncHandler(async (req, res) => {
    const customerId = req.user?._id;
    const out = await ClientCartsService.clearCart(customerId);
    res.json(out);
});

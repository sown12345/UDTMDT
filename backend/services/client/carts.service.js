import Cart from "../../models/carts.model.js";
import Product from "../../models/products.model.js";
import ProductItem from "../../models/product-items.model.js";
import { notFound, calcLinePrice, ok } from "./_utils.js";

// Lấy toàn bộ cart của khách (nhiều dòng)
export async function getCart(customerId) {
    const rows = await Cart.find({ customerId, deleted: false }).lean();

    const itemIds = rows.map(r => r.productItemId).filter(Boolean);
    const variants = await ProductItem.find({ _id: { $in: itemIds }, deleted: false }).lean();
    const productIds = [...new Set(variants.map(v => String(v.productId)))];
    const products = await Product.find({ _id: { $in: productIds }, deleted: false }).lean();

    const vMap = new Map(variants.map(v => [String(v._id), v]));
    const pMap = new Map(products.map(p => [String(p._id), p]));

    let totalAmount = 0;
    const items = rows.map(r => {
        const v = vMap.get(String(r.productItemId));
        const p = v ? pMap.get(String(v.productId)) : null;
        const { unit, amount } = calcLinePrice(p, v, r.quantity);
        totalAmount += amount;
        return {
            productId: v?.productId || null,
            productItemId: r.productItemId,
            quantity: Number(r.quantity || 0),
            unitPrice: unit,
            lineAmount: amount,
            product: p ? { _id: p._id, name: p.name, price: p.price } : null,
            variant: v ? { _id: v._id, sku: v.sku, stock: v.stock, color: v.color, size: v.size } : null,
            _rowId: r._id
        };
    });

    return ok({ items, totalAmount });
}

// Thêm/SP tăng số lượng
// body: { productId, productItemId, quantity }
export async function addToCart(customerId, { productId, productItemId, quantity = 1 }) {
    const v = await ProductItem.findOne({ _id: productItemId, productId, deleted: false }).lean();
    if (!v) notFound("ProductItem");

    const row = await Cart.findOneAndUpdate(
        { customerId, productItemId, deleted: false },
        { $inc: { quantity: Number(quantity) } },
        { upsert: true, new: true }
    );

    return getCart(customerId);
}

// Cập nhật số lượng tuyệt đối
// body: { productItemId, quantity }
export async function updateQuantity(customerId, { productItemId, quantity }) {
    const q = Math.max(0, Number(quantity || 0));
    if (q === 0) {
        await Cart.findOneAndUpdate({ customerId, productItemId, deleted: false }, { deleted: true });
    } else {
        const row = await Cart.findOneAndUpdate(
            { customerId, productItemId, deleted: false },
            { quantity: q },
            { new: true }
        );
        if (!row) notFound("CartItem");
    }
    return getCart(customerId);
}

// Xoá 1 dòng
// body: { productItemId }
export async function removeItem(customerId, { productItemId }) {
    const row = await Cart.findOneAndUpdate(
        { customerId, productItemId, deleted: false },
        { deleted: true },
        { new: true }
    );
    if (!row) notFound("CartItem");
    return getCart(customerId);
}

// Xoá sạch
export async function clearCart(customerId) {
    await Cart.updateMany({ customerId, deleted: false }, { deleted: true });
    return ok(true);
}

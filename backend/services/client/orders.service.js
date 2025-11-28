import Order from "../../models/order.model.js";
import Product from "../../models/products.model.js";
import ProductItem from "../../models/product-items.model.js";
import Cart from "../../models/carts.model.js";
import { ok, notFound, calcLinePrice } from "./_utils.js";
import { STATUS_ORDER } from "../../constants/enum.js";

export async function createOrderFromCart(customerId, payload) {
    const { fullname, email, phone, address, city, district, ward, note, paymentMethod } = payload || {};

    const carts = await Cart.find({ customerId, deleted: false }).lean();
    if (!carts.length) {
        const e = new Error("Giỏ hàng trống");
        e.status = 400;
        throw e;
    }

    const productItemIds = carts.map((c) => c.productItemId);
    const variants = await ProductItem.find({
        _id: { $in: productItemIds },
        deleted: false,
    }).lean();

    const productIds = [...new Set(variants.map((v) => String(v.productId)))];
    const products = await Product.find({
        _id: { $in: productIds },
        deleted: false,
    }).lean();

    const items = [];
    let total = 0;

    for (const cart of carts) {
        const variant = variants.find(
            (v) => String(v._id) === String(cart.productItemId)
        );
        if (!variant) {
            const e = new Error("Biến thể sản phẩm không tồn tại");
            e.status = 400;
            throw e;
        }

        const product = products.find(
            (p) => String(p._id) === String(variant.productId)
        );
        if (!product) {
            const e = new Error("Sản phẩm không tồn tại");
            e.status = 400;
            throw e;
        }

        const quantity = Number(cart.quantity || 0);
        if (quantity <= 0) {
            const e = new Error("Số lượng không hợp lệ");
            e.status = 400;
            throw e;
        }

        const stock = Number(variant.stock ?? 0);
        if (stock < quantity) {
            const e = new Error("Sản phẩm không đủ tồn kho");
            e.status = 400;
            throw e;
        }

        const { unit, amount } = calcLinePrice(product, variant, quantity);
        total += amount;

        items.push({
            productId: product._id,
            productItemId: variant._id,
            name: product.name,
            color: String(variant.color || ""),
            size: String(variant.size || ""),
            quantity,
            price: unit,
            discount: Number(variant.discount || 0),
            thumbnail: variant.thumbnail || "",
        });
    }

    const order = await Order.create({
        inforCustomer: {
            customerId,
            fullname,
            email,
            phone,
            address,
            city,
            district,
            ward,
            note,
        },
        items,
        total,
        paymentMethod: paymentMethod || "cod",
        status: STATUS_ORDER.PENDING,
        deleted: false,
    });

    await Promise.all(
        items.map((item) =>
            ProductItem.findByIdAndUpdate(item.productItemId, {
                $inc: { stock: -Number(item.quantity) },
            })
        )
    );

    await Cart.updateMany({ customerId, deleted: false }, { deleted: true });

    return order;
}

export async function listMyOrders(customerId, query = {}) {
    const { status, sort = "-createdAt" } = query;

    const cond = {
        "inforCustomer.customerId": customerId,
        deleted: false,
    };

    if (status) {
        cond.status = status;
    }

    const items = await Order.find(cond).sort(sort).lean();
    return ok(items, { total: items.length });
}

export async function getMyOrder(customerId, orderId) {
    const order = await Order.findOne({
        _id: orderId,
        "inforCustomer.customerId": customerId,
        deleted: false,
    });

    if (!order) notFound("Order");
    return order;
}

export async function cancelMyOrder(customerId, orderId) {
    const order = await Order.findOne({
        _id: orderId,
        "inforCustomer.customerId": customerId,
        deleted: false,
    });

    if (!order) notFound("Order");

    if (order.status !== STATUS_ORDER.PENDING) {
        const e = new Error("Không thể hủy đơn ở trạng thái hiện tại");
        e.status = 400;
        throw e;
    }

    order.status = STATUS_ORDER.CANCELLED;
    await order.save();

    await Promise.all(
        order.items.map((item) =>
            ProductItem.findByIdAndUpdate(item.productItemId, {
                $inc: { stock: Number(item.quantity) },
            })
        )
    );

    return order;
}

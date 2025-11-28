// services/admin/orders.service.js
import Order from "../../models/order.model.js";
import { ok, notFound } from "./_utils.js";

export async function listOrders({ search = "", status, sort = "-createdAt" } = {}) {
    const cond = { deleted: false };

    if (status) {
        cond.status = status;
    }

    if (search) {
        cond.$or = [
            { "inforCustomer.fullname": { $regex: search, $options: "i" } },
            { "inforCustomer.email": { $regex: search, $options: "i" } },
            // nếu sau này bạn có mã đơn (code), thêm: { code: { $regex: search, $options: "i" } }
        ];
    }

    const items = await Order.find(cond).sort(sort).lean();
    return ok(items, { total: items.length });
}

export async function getOrderById(id) {
    const doc = await Order.findById(id);
    if (!doc || doc.deleted) notFound("Order");
    return doc;
}

export async function updateOrderStatus(id, status) {
    const doc = await Order.findOneAndUpdate(
        { _id: id, deleted: false },
        { status },
        { new: true }
    );
    if (!doc) notFound("Order");
    return doc;
}

export async function softDeleteOrder(id) {
    const doc = await Order.findByIdAndUpdate(id, { deleted: true }, { new: true });
    if (!doc) notFound("Order");
    return doc;
}

// Trạng thái kích hoạt tài nguyên/người dùng/sản phẩm...
export const STATUS = Object.freeze({
    ACTIVE: "active",
    INACTIVE: "inactive",
});

// Phân loại ảnh sản phẩm
export const TYPE_IMAGE = Object.freeze({
    MAIN: "main",
    SUB: "sub",
});


export const STATUS_ORDER = Object.freeze({
    PENDING: "pending",              // chờ xác nhận
    CONFIRMED: "confirmed",          // đã xác nhận
    SHIPPING: "shipping",            // đang giao
    DELIVERED: "delivered",          // đã giao
    CANCELLED: "cancelled",          // đã hủy
    RETURNING: "returning",          // đang hoàn trả
    RETURNED: "returned",            // đã hoàn trả
});


export const PERMS = {
    // Products (SPU)
    PRODUCT_READ: "product:read",
    PRODUCT_CREATE: "product:create",
    PRODUCT_UPDATE: "product:update",
    PRODUCT_DELETE: "product:delete",

    // Product Items (SKU)
    PRODUCT_ITEM_READ: "product-item:read",
    PRODUCT_ITEM_CREATE: "product-item:create",
    PRODUCT_ITEM_UPDATE: "product-item:update",
    PRODUCT_ITEM_DELETE: "product-item:delete",
    PRODUCT_ITEM_STOCK: "product-item:stock",

    // Categories
    CATEGORY_READ: "category:read",
    CATEGORY_CREATE: "category:create",
    CATEGORY_UPDATE: "category:update",
    CATEGORY_DELETE: "category:delete",

    // Assets (Cloudinary links, productAssets)
    ASSET_READ: "asset:read",
    ASSET_CREATE: "asset:create",
    ASSET_UPDATE: "asset:update",
    ASSET_DELETE: "asset:delete",
    ASSET_ATTACH: "asset:attach",

    // Colors
    COLOR_READ: "color:read",
    COLOR_CREATE: "color:create",
    COLOR_UPDATE: "color:update",
    COLOR_DELETE: "color:delete",

    // Sizes
    SIZE_READ: "size:read",
    SIZE_CREATE: "size:create",
    SIZE_UPDATE: "size:update",
    SIZE_DELETE: "size:delete",

    // Customers
    CUSTOMER_READ: "customer:read",
    CUSTOMER_CREATE: "customer:create",
    CUSTOMER_UPDATE: "customer:update",
    CUSTOMER_DELETE: "customer:delete",

    // Carts
    CART_READ: "cart:read",
    CART_UPDATE: "cart:update",
    CART_DELETE: "cart:delete",

    // Orders
    ORDER_READ: "order:read",
    ORDER_CREATE: "order:create",
    ORDER_UPDATE: "order:update",
    ORDER_DELETE: "order:delete",

    // Reviews
    REVIEW_READ: "review:read",
    REVIEW_CREATE: "review:create",
    REVIEW_UPDATE: "review:update",
    REVIEW_DELETE: "review:delete",

    // Accounts & Roles
    ACCOUNT_READ: "account:read",
    ACCOUNT_CREATE: "account:create",
    ACCOUNT_UPDATE: "account:update",
    ACCOUNT_DELETE: "account:delete",

    ROLE_READ: "role:read",
    ROLE_CREATE: "role:create",
    ROLE_UPDATE: "role:update",
    ROLE_DELETE: "role:delete",

    // Super
    ALL: "all",
};

// Gộp nhanh theo domain
export const PERM_GROUPS = {
    PRODUCT_ALL: [PERMS.PRODUCT_READ, PERMS.PRODUCT_CREATE, PERMS.PRODUCT_UPDATE, PERMS.PRODUCT_DELETE],
    PRODUCT_ITEM_ALL: [PERMS.PRODUCT_ITEM_READ, PERMS.PRODUCT_ITEM_CREATE, PERMS.PRODUCT_ITEM_UPDATE, PERMS.PRODUCT_ITEM_DELETE, PERMS.PRODUCT_ITEM_STOCK],
    CATEGORY_ALL: [PERMS.CATEGORY_READ, PERMS.CATEGORY_CREATE, PERMS.CATEGORY_UPDATE, PERMS.CATEGORY_DELETE],
    ASSET_ALL: [PERMS.ASSET_READ, PERMS.ASSET_CREATE, PERMS.ASSET_UPDATE, PERMS.ASSET_DELETE, PERMS.ASSET_ATTACH],
    COLOR_ALL: [PERMS.COLOR_READ, PERMS.COLOR_CREATE, PERMS.COLOR_UPDATE, PERMS.COLOR_DELETE],
    SIZE_ALL: [PERMS.SIZE_READ, PERMS.SIZE_CREATE, PERMS.SIZE_UPDATE, PERMS.SIZE_DELETE],
    CUSTOMER_ALL: [PERMS.CUSTOMER_READ, PERMS.CUSTOMER_CREATE, PERMS.CUSTOMER_UPDATE, PERMS.CUSTOMER_DELETE],
    CART_ALL: [PERMS.CART_READ, PERMS.CART_UPDATE, PERMS.CART_DELETE],
    ORDER_ALL: [PERMS.ORDER_READ, PERMS.ORDER_CREATE, PERMS.ORDER_UPDATE, PERMS.ORDER_DELETE],
    REVIEW_ALL: [PERMS.REVIEW_READ, PERMS.REVIEW_CREATE, PERMS.REVIEW_UPDATE, PERMS.REVIEW_DELETE],
    ACCOUNT_ALL: [PERMS.ACCOUNT_READ, PERMS.ACCOUNT_CREATE, PERMS.ACCOUNT_UPDATE, PERMS.ACCOUNT_DELETE],
    ROLE_ALL: [PERMS.ROLE_READ, PERMS.ROLE_CREATE, PERMS.ROLE_UPDATE, PERMS.ROLE_DELETE],
};

// Default roles ví dụ
export const DEFAULT_ROLES = {
    SUPER_ADMIN: { name: "Super Admin", permissions: [PERMS.ALL] },
    ADMIN: {
        name: "Admin", permissions: [].concat(
            PERM_GROUPS.PRODUCT_ALL,
            PERM_GROUPS.PRODUCT_ITEM_ALL,
            PERM_GROUPS.CATEGORY_ALL,
            PERM_GROUPS.ASSET_ALL,
            PERM_GROUPS.COLOR_ALL,
            PERM_GROUPS.SIZE_ALL,
            PERM_GROUPS.CUSTOMER_ALL,
            PERM_GROUPS.CART_ALL,
            PERM_GROUPS.ORDER_ALL,
            PERM_GROUPS.REVIEW_ALL,
            PERM_GROUPS.ACCOUNT_ALL,
            PERM_GROUPS.ROLE_ALL
        )
    },
    CONTENT_ADMIN: {
        name: "Content Admin", permissions: [].concat(
            PERM_GROUPS.PRODUCT_ALL,
            PERM_GROUPS.PRODUCT_ITEM_ALL,
            PERM_GROUPS.CATEGORY_ALL,
            PERM_GROUPS.ASSET_ALL,
            [PERMS.COLOR_READ, PERMS.SIZE_READ, PERMS.REVIEW_READ, PERMS.REVIEW_UPDATE]
        )
    },
    SUPPORT: {
        name: "Support", permissions: [].concat(
            [PERMS.CUSTOMER_READ],
            [PERMS.CART_READ, PERMS.CART_UPDATE],
            [PERMS.ORDER_READ, PERMS.ORDER_UPDATE],
            [PERMS.REVIEW_READ]
        )
    },
    VIEWER: {
        name: "Viewer", permissions: [
            PERMS.PRODUCT_READ, PERMS.PRODUCT_ITEM_READ,
            PERMS.CATEGORY_READ, PERMS.ASSET_READ,
            PERMS.COLOR_READ, PERMS.SIZE_READ,
            PERMS.CUSTOMER_READ, PERMS.CART_READ,
            PERMS.ORDER_READ, PERMS.REVIEW_READ,
            PERMS.ACCOUNT_READ, PERMS.ROLE_READ,
        ]
    },
};

// Helper (cho middleware requirePerm nếu bạn dùng)
export function hasAll(userPerms = [], required = []) {
    if (userPerms?.includes(PERMS.ALL)) return true;
    if (!required?.length) return true;
    return required.every(p => userPerms.includes(p));
}
export function hasAny(userPerms = [], required = []) {
    if (userPerms?.includes(PERMS.ALL)) return true;
    if (!required?.length) return true;
    return required.some(p => userPerms.includes(p));
}

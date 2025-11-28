// src/api/clientApi.js
import axios from "axios";

const client = axios.create({
    baseURL: "http://localhost:3000/api/client",
    withCredentials: true,
});

// Gắn token khách hàng vào header nếu có
client.interceptors.request.use((config) => {
    try {
        const token = localStorage.getItem("customer_token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    } catch (e) {
        // ignore
    }
    return config;
});

// ================== PRODUCTS ==================
export const productsApi = {
    // GET /api/client/products?search=&categoryId=
    list(params = {}) {
        return client.get("/products", { params });
    },

    // GET /api/client/products/:id
    detail(id) {
        return client.get(`/products/${id}`);
    },

    // GET /api/client/products/:id/variants
    variants(id) {
        return client.get(`/products/${id}/variants`);
    },

    // GET /api/client/products/_meta/colors
    metaColors() {
        return client.get("/products/_meta/colors");
    },

    // GET /api/client/products/_meta/sizes
    metaSizes() {
        return client.get("/products/_meta/sizes");
    },
};

// ================== CATEGORIES ==================
export const categoriesApi = {
    // GET /api/client/categories
    list(params = {}) {
        return client.get("/categories", { params });
    },
};

// ================== AUTH (khách hàng) ==================
export const authApi = {
    // POST /api/client/auth/register
    register(data) {
        return client.post("/auth/register", data);
    },

    // POST /api/client/auth/login
    login(data) {
        return client.post("/auth/login", data);
    },

    // GET /api/client/auth/profile
    profile() {
        return client.get("/auth/profile");
    },

    // PATCH /api/client/auth/profile
    updateProfile(data) {
        return client.patch("/auth/profile", data);
    },

    // PATCH /api/client/auth/password
    changePassword(data) {
        return client.patch("/auth/password", data);
    },
};

// ================== CART ==================
export const cartApi = {
    get() {
        return client.get("/cart");
    },
    add(data) {
        // { productId, productItemId, quantity }
        return client.post("/cart/add", data);
    },
    updateQuantity(data) {
        // { productItemId, quantity }
        return client.patch("/cart/quantity", data);
    },
    removeItem(data) {
        // axios delete gửi body qua { data }
        return client.delete("/cart/item", { data });
    },
    clear() {
        return client.delete("/cart/clear");
    },
};

// ================== ORDERS ==================
export const ordersApi = {
    createFromCart(data) {
        // { fullname, email, phone, address, city, district, ward, note, paymentMethod }
        return client.post("/orders/create-from-cart", data);
    },
    list(params = {}) {
        return client.get("/orders", { params });
    },
    detail(id) {
        return client.get(`/orders/${id}`);
    },
    cancel(id) {
        return client.patch(`/orders/${id}/cancel`);
    },
};

export default client;

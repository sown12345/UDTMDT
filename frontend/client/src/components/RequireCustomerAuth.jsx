import React from "react";
import { Navigate, useLocation } from "react-router-dom";

export default function RequireCustomerAuth({ children }) {
    const location = useLocation();

    let isAuthenticated = false;

    try {
        const token = localStorage.getItem("customer_token");
        const rawUser = localStorage.getItem("user");
        const user = rawUser ? JSON.parse(rawUser) : null;

        isAuthenticated = !!token && !!user;
    } catch {
        isAuthenticated = false;
    }

    if (!isAuthenticated) {
        // Chuyển sang /login và ghi lại trang đang định vào (from)
        return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    }

    // Nếu đã login thì render con bình thường
    return children;
}

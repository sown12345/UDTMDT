import express from "express";
import * as ctrl from "../../controllers/client/auth.controller.js";

const router = express.Router();

// Middleware validate đăng ký
function validateRegister(req, res, next) {
    const errors = [];
    const { email, password, fullName } = req.body || {};

    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
        errors.push({ field: "email", message: "Email không hợp lệ" });
    }

    if (!password || password.length < 6) {
        errors.push({ field: "password", message: "Mật khẩu phải ít nhất 6 ký tự" });
    }

    if (!fullName || !fullName.trim()) {
        errors.push({ field: "fullName", message: "Họ tên không được để trống" });
    }

    if (errors.length > 0) {
        return res.status(400).json({
            message: "Dữ liệu đăng ký không hợp lệ",
            errors,
        });
    }

    next();
}

// Middleware validate đăng nhập
function validateLogin(req, res, next) {
    const errors = [];
    const { email, password } = req.body || {};

    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
        errors.push({ field: "email", message: "Email không hợp lệ" });
    }

    if (!password) {
        errors.push({ field: "password", message: "Mật khẩu không được để trống" });
    }

    if (errors.length > 0) {
        return res.status(400).json({
            message: "Dữ liệu đăng nhập không hợp lệ",
            errors,
        });
    }

    next();
}

// Routes
router.post("/register", validateRegister, ctrl.register);
router.post("/login", validateLogin, ctrl.login);

export default router;

// src/pages/Register.jsx
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { authApi } from "../api/clientApi";

export default function Register() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        fullName: "",
        email: "",
        password: "",
        confirmPassword: "",
        phone: "",
    });

    const [errors, setErrors] = useState({});
    const [generalError, setGeneralError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        setErrors((prev) => ({ ...prev, [name]: "" }));
        setGeneralError("");
    };

    const validateLocal = () => {
        const newErrors = {};
        if (!form.fullName.trim()) newErrors.fullName = "Họ tên không được để trống";
        if (!form.email.trim()) newErrors.email = "Email không được để trống";
        if (!form.password) newErrors.password = "Mật khẩu không được để trống";
        if (form.password && form.password.length < 6)
            newErrors.password = "Mật khẩu phải ít nhất 6 ký tự";
        if (!form.confirmPassword)
            newErrors.confirmPassword = "Vui lòng nhập lại mật khẩu";
        if (form.password && form.confirmPassword && form.password !== form.confirmPassword)
            newErrors.confirmPassword = "Mật khẩu nhập lại không khớp";

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateLocal()) return;

        try {
            setLoading(true);
            setGeneralError("");

            const payload = {
                fullName: form.fullName,
                email: form.email,
                password: form.password,
                phone: form.phone,
            };

            const res = await authApi.register(payload);
            // Backend trả { token, customer }
            const { token, customer } = res.data || {};

            if (token && customer) {
                // Lưu để Navbar & các chỗ khác dùng
                localStorage.setItem("customer_token", token);
                localStorage.setItem("user", JSON.stringify(customer));

                alert("Đăng ký thành công!");
                navigate("/"); // hoặc "/profile" nếu muốn
            } else {
                setGeneralError("Đăng ký không thành công. Vui lòng thử lại.");
            }
        } catch (err) {
            console.error(err);
            const data = err.response?.data;

            // lỗi validate từ middleware: { message, errors: [{field, message}] }
            if (Array.isArray(data?.errors)) {
                const backendErrors = {};
                data.errors.forEach((e) => {
                    if (e.field) backendErrors[e.field] = e.message;
                });
                setErrors((prev) => ({ ...prev, ...backendErrors }));
            }

            // lỗi từ service: Email đã tồn tại...
            if (data?.message) {
                setGeneralError(data.message);
            } else {
                setGeneralError("Đã xảy ra lỗi. Vui lòng thử lại sau.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#FFF8E7] flex items-center justify-center px-4 py-10">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-6 md:p-8">
                <h1 className="text-2xl font-bold text-[#4b3b27] text-center mb-2">
                    Đăng ký tài khoản
                </h1>
                <p className="text-sm text-[#6b4e1c] text-center mb-4">
                    Tạo tài khoản để mua sắm và theo dõi đơn hàng dễ dàng hơn.
                </p>

                {generalError && (
                    <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                        {generalError}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-3">
                    {/* Họ tên */}
                    <div>
                        <label className="block text-sm font-medium text-[#4b3b27] mb-1">
                            Họ và tên <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            name="fullName"
                            value={form.fullName}
                            onChange={handleChange}
                            className={`w-full px-3 py-2 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-[#facc15] ${errors.fullName ? "border-red-400" : "border-[#e6c97b]"
                                }`}
                            placeholder="Nguyễn Văn A"
                        />
                        {errors.fullName && (
                            <p className="mt-1 text-xs text-red-500">{errors.fullName}</p>
                        )}
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-sm font-medium text-[#4b3b27] mb-1">
                            Email <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            className={`w-full px-3 py-2 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-[#facc15] ${errors.email ? "border-red-400" : "border-[#e6c97b]"
                                }`}
                            placeholder="email@domain.com"
                        />
                        {errors.email && (
                            <p className="mt-1 text-xs text-red-500">{errors.email}</p>
                        )}
                    </div>

                    {/* Mật khẩu */}
                    <div>
                        <label className="block text-sm font-medium text-[#4b3b27] mb-1">
                            Mật khẩu <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="password"
                            name="password"
                            value={form.password}
                            onChange={handleChange}
                            className={`w-full px-3 py-2 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-[#facc15] ${errors.password ? "border-red-400" : "border-[#e6c97b]"
                                }`}
                            placeholder="Ít nhất 6 ký tự"
                        />
                        {errors.password && (
                            <p className="mt-1 text-xs text-red-500">{errors.password}</p>
                        )}
                    </div>

                    {/* Nhập lại mật khẩu */}
                    <div>
                        <label className="block text-sm font-medium text-[#4b3b27] mb-1">
                            Nhập lại mật khẩu <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="password"
                            name="confirmPassword"
                            value={form.confirmPassword}
                            onChange={handleChange}
                            className={`w-full px-3 py-2 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-[#facc15] ${errors.confirmPassword ? "border-red-400" : "border-[#e6c97b]"
                                }`}
                            placeholder="Nhập lại mật khẩu"
                        />
                        {errors.confirmPassword && (
                            <p className="mt-1 text-xs text-red-500">
                                {errors.confirmPassword}
                            </p>
                        )}
                    </div>

                    {/* Số điện thoại (optional) */}
                    <div>
                        <label className="block text-sm font-medium text-[#4b3b27] mb-1">
                            Số điện thoại
                        </label>
                        <input
                            type="text"
                            name="phone"
                            value={form.phone}
                            onChange={handleChange}
                            className="w-full px-3 py-2 rounded-lg border text-sm outline-none border-[#e6c97b] focus:ring-2 focus:ring-[#facc15]"
                            placeholder="Ví dụ: 0901234567"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full mt-2 py-2.5 bg-[#8b5a1e] text-white rounded-lg text-sm font-semibold hover:bg-[#a76d2b] transition disabled:opacity-60"
                    >
                        {loading ? "Đang xử lý..." : "Đăng ký"}
                    </button>
                </form>

                <p className="mt-4 text-center text-xs text-[#6b4e1c]">
                    Đã có tài khoản?{" "}
                    <Link to="/login" className="text-[#8b5a1e] font-semibold underline">
                        Đăng nhập
                    </Link>
                </p>
            </div>
        </div>
    );
}

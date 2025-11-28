import React, { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { authApi } from "../api/clientApi";

export default function Login() {
    const navigate = useNavigate();
    const location = useLocation();

    // Nếu có state.from (chuyển hướng từ /cart, /order...) thì login xong quay lại đó
    const from = location.state?.from || "/";

    const [form, setForm] = useState({
        email: "",
        password: "",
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
        if (!form.email.trim()) newErrors.email = "Email không được để trống";
        if (!form.password) newErrors.password = "Mật khẩu không được để trống";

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
                email: form.email,
                password: form.password,
            };

            const res = await authApi.login(payload);
            // Backend trả { token, customer }
            const { token, customer } = res.data || {};

            if (token && customer) {
                localStorage.setItem("customer_token", token);
                localStorage.setItem("user", JSON.stringify(customer));

                // Đăng nhập xong về lại trang trước (nếu có), không thì về trang chủ
                navigate(from, { replace: true });
            } else {
                setGeneralError("Đăng nhập không thành công. Vui lòng thử lại.");
            }
        } catch (err) {
            console.error(err);
            const data = err.response?.data;

            // Nếu backend trả message: "Email hoặc mật khẩu không đúng" v.v.
            if (data?.message) {
                setGeneralError(data.message);
            } else {
                setGeneralError("Đã xảy ra lỗi. Vui lòng thử lại sau.");
            }

            // Nếu có mảng errors từ middleware
            if (Array.isArray(data?.errors)) {
                const backendErrors = {};
                data.errors.forEach((e) => {
                    if (e.field) backendErrors[e.field] = e.message;
                });
                setErrors((prev) => ({ ...prev, ...backendErrors }));
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#FFF8E7] flex items-center justify-center px-4 py-10">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-6 md:p-8">
                <h1 className="text-2xl font-bold text-[#4b3b27] text-center mb-2">
                    Đăng nhập
                </h1>
                <p className="text-sm text-[#6b4e1c] text-center mb-4">
                    Đăng nhập để tiếp tục mua sắm và theo dõi đơn hàng của bạn.
                </p>

                {generalError && (
                    <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                        {generalError}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-3">
                    {/* Email */}
                    <div>
                        <label className="block text-sm font-medium text-[#4b3b27] mb-1">
                            Email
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
                            Mật khẩu
                        </label>
                        <input
                            type="password"
                            name="password"
                            value={form.password}
                            onChange={handleChange}
                            className={`w-full px-3 py-2 rounded-lg border text-sm outline-none focus:ring-2 focus:ring-[#facc15] ${errors.password ? "border-red-400" : "border-[#e6c97b]"
                                }`}
                            placeholder="Nhập mật khẩu"
                        />
                        {errors.password && (
                            <p className="mt-1 text-xs text-red-500">{errors.password}</p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full mt-2 py-2.5 bg-[#8b5a1e] text-white rounded-lg text-sm font-semibold hover:bg-[#a76d2b] transition disabled:opacity-60"
                    >
                        {loading ? "Đang xử lý..." : "Đăng nhập"}
                    </button>
                </form>

                <p className="mt-4 text-center text-xs text-[#6b4e1c]">
                    Chưa có tài khoản?{" "}
                    <Link to="/register" className="text-[#8b5a1e] font-semibold underline">
                        Đăng ký ngay
                    </Link>
                </p>
            </div>
        </div>
    );
}

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login as saveLogin } from "../utils/auth";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: form.email,
          password: form.password,
        }),
        credentials: "include",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || "Đăng nhập thất bại");
      }

      // Backend trả { token, account }
      saveLogin(data.token, data.account);

      navigate("/dashboard");
    } catch (err) {
      setErrorMsg(err.message || "Có lỗi xảy ra, vui lòng thử lại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#F7D9A7]">
      <div className="bg-white shadow-lg rounded-2xl p-8 w-[350px]">
        <h1 className="text-2xl font-bold text-center text-[#9b5c00] mb-6">
          Đăng nhập quản trị
        </h1>

        {errorMsg && (
          <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-semibold text-[#4b3b27] mb-1">
              Tài khoản (Email)
            </label>
            <input
              type="email"
              name="email"
              placeholder="Nhập email quản trị..."
              value={form.email}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#c97c0c]"
              required
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-semibold text-[#4b3b27] mb-1">
              Mật khẩu
            </label>
            <input
              type="password"
              name="password"
              placeholder="Nhập mật khẩu..."
              value={form.password}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#c97c0c]"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#c97c0c] hover:bg-[#9b5c00] disabled:opacity-70 text-white font-semibold py-2 rounded-md transition"
          >
            {loading ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>
        </form>

        <p className="text-sm text-center mt-4 text-[#4b3b27]">
          Chưa có tài khoản?{" "}
          <Link
            to="/register"
            className="text-[#c97c0c] font-semibold hover:text-[#9b5c00]"
          >
            Đăng ký ngay
          </Link>
        </p>
      </div>
    </div>
  );
}

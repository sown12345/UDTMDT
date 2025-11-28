import React from "react";

const Register = () => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-[#F7D9A7]">
      <div className="bg-white shadow-lg rounded-2xl p-8 w-[350px]">
        <h1 className="text-2xl font-bold text-center text-[#9b5c00] mb-6">
          Đăng ký quản trị
        </h1>
        <form>
          <div className="mb-4">
            <label className="block text-sm font-semibold text-[#4b3b27] mb-1">
              Tên tài khoản quản trị
            </label>
            <input
              type="text"
              placeholder="Nhập tên tài khoản"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#c97c0c]"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-semibold text-[#4b3b27] mb-1">
              Mật khẩu
            </label>
            <input
              type="password"
              placeholder="Nhập mật khẩu"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#c97c0c]"
            />
          </div>
          <div className="mb-6">
            <label className="block text-sm font-semibold text-[#4b3b27] mb-1">
              Xác nhận mật khẩu
            </label>
            <input
              type="password"
              placeholder="Nhập lại mật khẩu"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#c97c0c]"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-[#c97c0c] hover:bg-[#9b5c00] text-white font-semibold py-2 rounded-md transition-colors">
            Đăng ký
          </button>
        </form>

        <p className="text-sm text-center mt-4 text-[#4b3b27]">
          Đã có tài khoản?{" "}
          <a href="/" className="text-[#c97c0c] font-semibold hover:text-[#9b5c00]">
            Đăng nhập ngay
          </a>
        </p>
      </div>
    </div>
  );
};

export default Register;

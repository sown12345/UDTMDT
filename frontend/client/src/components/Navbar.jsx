import React, { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ShoppingCart } from "lucide-react";

export default function Navbar() {
  const navigate = useNavigate();

  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem("user");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [cartCount, setCartCount] = useState(() => {
    try {
      const raw = localStorage.getItem("cart");
      const cart = raw ? JSON.parse(raw) : [];
      return Array.isArray(cart)
        ? cart.reduce((sum, item) => sum + (item.quantity || 0), 0)
        : 0;
    } catch {
      return 0;
    }
  });

  // Cập nhật khi localStorage thay đổi 
  useEffect(() => {
    const handleStorage = () => {
      try {
        const rawUser = localStorage.getItem("user");
        setUser(rawUser ? JSON.parse(rawUser) : null);

        const rawCart = localStorage.getItem("cart");
        const cart = rawCart ? JSON.parse(rawCart) : [];
        setCartCount(
          Array.isArray(cart)
            ? cart.reduce((sum, item) => sum + (item.quantity || 0), 0)
            : 0
        );
      } catch {
        setUser(null);
        setCartCount(0);
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  // Cập nhật cartCount khi vào lại trang (đề phòng có thay đổi trong cùng tab)
  useEffect(() => {
    try {
      const rawCart = localStorage.getItem("cart");
      const cart = rawCart ? JSON.parse(rawCart) : [];
      setCartCount(
        Array.isArray(cart)
          ? cart.reduce((sum, item) => sum + (item.quantity || 0), 0)
          : 0
      );
    } catch {
      setCartCount(0);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("customer_token");
    localStorage.removeItem("user");
    setUser(null);
    navigate("/");
  };

  const linkBaseClass =
    "text-sm font-medium px-3 py-2 rounded-lg transition-colors";
  const activeClass = "text-[#8b5a1e]";
  const inactiveClass = "text-[#4b3b27] hover:text-[#8b5a1e]";

  return (
    <header className="bg-[#FFF8E7] sticky top-0 z-40 border-b border-[#f3e2b5] backdrop-blur">
      <nav className="max-w-6xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between gap-4">
        {/* Logo */}
        <div
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => navigate("/")}
        >
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#facc15] to-[#f97316] flex items-center justify-center text-white font-bold text-lg shadow">
            Q
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-base md:text-lg font-extrabold text-[#4b3b27]">
              QShop
            </span>
            <span className="text-[11px] md:text-xs text-[#8b5a1e]">
              Thời trang & phong cách
            </span>
          </div>
        </div>

        {/* Menu chính */}
        <div className="hidden md:flex items-center gap-1">
          <NavLink
            to="/"
            className={({ isActive }) =>
              `${linkBaseClass} ${isActive ? activeClass : inactiveClass
              }`
            }
          >
            Trang chủ
          </NavLink>
          <NavLink
            to="/shop"
            className={({ isActive }) =>
              `${linkBaseClass} ${isActive ? activeClass : inactiveClass
              }`
            }
          >
            Sản phẩm
          </NavLink>
          <NavLink
            to="/about"
            className={({ isActive }) =>
              `${linkBaseClass} ${isActive ? activeClass : inactiveClass
              }`
            }
          >
            Giới thiệu
          </NavLink>
        </div>

        {/* Góc phải: Giỏ + Auth */}
        <div className="flex items-center gap-3">
          {/* Nút giỏ hàng */}
          <button
            onClick={() => navigate("/cart")}
            className="relative p-2 rounded-full bg-white shadow hover:shadow-md border border-[#f3e2b5] transition"
          >
            <ShoppingCart className="w-5 h-5 text-[#8b5a1e]" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-[#ef4444] text-white text-[10px] rounded-full flex items-center justify-center px-1">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </button>

          {/* Nếu chưa login: Đăng nhập / Đăng ký */}
          {!user ? (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="text-xs md:text-sm px-3 py-1.5 rounded-lg border border-[#e6c97b] text-[#4b3b27] hover:bg-[#fef3c7] font-medium transition"
              >
                Đăng nhập
              </Link>
              <Link
                to="/register"
                className="text-xs md:text-sm px-3 py-1.5 rounded-lg bg-[#8b5a1e] text-white hover:bg-[#a76d2b] font-semibold transition"
              >
                Đăng ký
              </Link>
            </div>
          ) : (
            // Nếu đã login: tên + Đăng xuất
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate("/profile")}
                className="hidden md:flex flex-col items-start text-xs"
              >
                <span className="text-[11px] text-[#6b4e1c]">
                  Xin chào,
                </span>
                <span className="text-sm font-semibold text-[#4b3b27] max-w-[120px] truncate">
                  {user.fullName || user.name || "Khách hàng"}
                </span>
              </button>

              <button
                onClick={() => navigate("/profile")}
                className="md:hidden text-xs text-[#4b3b27]"
              >
                {user.fullName?.split(" ").slice(-1)[0] || "Profile"}
              </button>

              <button
                onClick={handleLogout}
                className="text-xs md:text-sm px-3 py-1.5 rounded-lg border border-[#e6c97b] text-[#4b3b27] hover:bg-[#fef3c7] font-medium transition"
              >
                Đăng xuất
              </button>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}

import React, { useState } from "react";
import { Menu } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { logout } from "../utils/auth";
import AddProduct from "./AddProduct";
import Products from "./Products";
import Account from "./Account";
import Category from "./Category";
import Size from "./Size";
import Color from "./Color";
import Profile from "./Profile";

export default function AdminLayout() {
  const [activeTab, setActiveTab] = useState("profile");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const navigate = useNavigate();

  const handleLogout = () => {
    if (window.confirm("Bạn có chắc muốn đăng xuất?")) {
      logout();
      navigate("/login");
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case "profile":
        return <Profile />;
      case "account":
        return <Account />;
      case "products":
        return (
          <Products
            products={products}
            setProducts={setProducts}
            setActiveTab={setActiveTab}
            setEditingProduct={setEditingProduct}
          />
        );
      case "add":
        return (
          <AddProduct
            setActiveTab={setActiveTab}
            products={products}
            setProducts={setProducts}
          />
        );
      case "edit":
        return (
          <AddProduct
            setActiveTab={setActiveTab}
            products={products}
            setProducts={setProducts}
            editingProduct={editingProduct}
            setEditingProduct={setEditingProduct}
          />
        );
      case "category":
        return <Category />;
      case "size":
        return <Size />;
      case "color":
        return <Color />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#F7D9A7] flex flex-col text-sm">
      <header className="flex justify-between items-center bg-[#f8e6c1] border-b-2 border-[#8b5a1e] px-4 py-2 shadow-sm">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="bg-[#8b5a1e] text-white p-1 rounded hover:bg-[#a76d2b]"
          >
            <Menu size={18} />
          </button>
          <h1 className="text-lg font-bold text-[#4b3b27]">Trang Quản Trị</h1>
        </div>
        <button
          onClick={handleLogout}
          className="bg-red-500 text-white px-3 py-1.5 rounded hover:bg-red-600 text-xs"
        >
          Đăng xuất
        </button>
      </header>

      <div className="flex flex-1">
        {sidebarOpen && (
          <aside className="w-52 bg-[#fff8dc] p-4 shadow-md border-r border-[#e6c97b] text-sm">
            {[
              { key: "profile", label: "Thông tin cá nhân" },
              { key: "account", label: "QL tài khoản & quyền" },
              { key: "products", label: "QL sản phẩm" },
              { key: "add", label: "Thêm sản phẩm" },
              { key: "category", label: "QL danh mục" },
              { key: "size", label: "QL kích thước" },
              { key: "color", label: "QL màu sắc" },
            ].map((item) => (
              <button
                key={item.key}
                onClick={() => setActiveTab(item.key)}
                className={`block w-full text-left px-3 py-1.5 rounded mb-1 transition ${activeTab === item.key
                  ? "bg-[#fde68a] font-semibold text-[#4b3b27]"
                  : "hover:bg-[#fef3c7]"
                  }`}
              >
                {item.label}
              </button>
            ))}
          </aside>
        )}

        <main className="flex-1 p-4 overflow-auto">{renderContent()}</main>
      </div>
    </div>
  );
}

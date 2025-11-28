import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";
import { productsApi, categoriesApi } from "../api/clientApi";

export default function Shop() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [products, setProducts] = useState([]);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [loadingProducts, setLoadingProducts] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [error, setError] = useState("");

  // Lấy danh mục từ API
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoadingCategories(true);
        setError("");
        const res = await categoriesApi.list();
        // backend: { ok: true, result: [...], total }
        setCategories(res.data?.result || []);
      } catch (err) {
        console.error(err);
        setError("Không tải được danh mục. Vui lòng thử lại sau.");
      } finally {
        setLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);

  // Lấy sản phẩm mỗi khi category hoặc search thay đổi
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoadingProducts(true);
        setError("");

        const params = {};
        if (selectedCategoryId) params.categoryId = selectedCategoryId;
        if (search) params.search = search;

        const res = await productsApi.list(params);
        // backend: { ok: true, result: [...], total }
        setProducts(res.data?.result || []);
      } catch (err) {
        console.error(err);
        setError("Không tải được sản phẩm. Vui lòng thử lại sau.");
      } finally {
        setLoadingProducts(false);
      }
    };

    fetchProducts();
  }, [selectedCategoryId, search]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearch(searchInput.trim());
  };

  const handleCardClick = (productId) => {
    navigate(`/product/${productId}`);
  };

  return (
    <div className="min-h-screen bg-[#FFF8E7] flex flex-col">
      {/* Banner + thanh tìm kiếm */}
      <section className="bg-gradient-to-r from-[#fde68a] via-[#fce7a0] to-[#fcd34d] py-10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-[#4b3b27]">
              Bộ sưu tập thời trang
            </h1>
            <p className="mt-2 text-[#6b4e1c]">
              Khám phá các mẫu quần áo được cập nhật từ hệ thống backend.
            </p>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center gap-2 bg-white rounded-full shadow px-4 py-2 w-full md:w-[320px]"
          >
            <input
              type="text"
              placeholder="Tìm kiếm tên sản phẩm..."
              className="flex-1 outline-none text-sm text-[#4b3b27]"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            <button
              type="submit"
              className="text-sm px-3 py-1 bg-[#8b5a1e] text-white rounded-full hover:bg-[#a76d2b] transition"
            >
              Tìm
            </button>
          </form>
        </div>
      </section>

      {/* Nội dung chính */}
      <main className="flex-1 max-w-6xl mx-auto px-4 md:px-6 py-10 flex flex-col md:flex-row gap-8">
        {/* Sidebar danh mục */}
        <aside className="w-full md:w-64 bg-white rounded-2xl shadow p-4 h-max">
          <h2 className="text-lg font-semibold text-[#4b3b27] mb-3">
            Danh mục
          </h2>

          {loadingCategories ? (
            <p className="text-sm text-gray-500">Đang tải danh mục...</p>
          ) : (
            <ul className="space-y-1 max-h-80 overflow-y-auto custom-scrollbar">
              <li>
                <button
                  onClick={() => setSelectedCategoryId("")}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-sm ${!selectedCategoryId
                      ? "bg-[#fde68a] text-[#4b3b27] font-semibold"
                      : "hover:bg-[#fef3c7] text-[#4b3b27]"
                    }`}
                >
                  Tất cả sản phẩm
                </button>
              </li>

              {categories.map((cat) => (
                <li key={cat._id}>
                  <button
                    onClick={() => setSelectedCategoryId(cat._id)}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-sm ${selectedCategoryId === cat._id
                        ? "bg-[#fde68a] text-[#4b3b27] font-semibold"
                        : "hover:bg-[#fef3c7] text-[#4b3b27]"
                      }`}
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>

        {/* Danh sách sản phẩm */}
        <section className="flex-1">
          {error && (
            <p className="mb-3 text-sm text-red-500 bg-red-50 border border-red-100 px-3 py-2 rounded-lg">
              {error}
            </p>
          )}

          {loadingProducts ? (
            <p className="text-sm text-gray-500">Đang tải sản phẩm...</p>
          ) : products.length === 0 ? (
            <p className="text-gray-500 mt-6 text-center">
              Không có sản phẩm phù hợp.
            </p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {products.map((product) => (
                <div
                  key={product._id}
                  className="bg-white rounded-2xl shadow hover:shadow-lg transition cursor-pointer flex flex-col"
                  onClick={() => handleCardClick(product._id)}
                >
                  <div className="relative aspect-[3/4] overflow-hidden rounded-t-2xl">
                    <img
                      src={
                        product.thumbnail ||
                        "https://via.placeholder.com/300x400?text=No+Image"
                      }
                      alt={product.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform"
                    />
                    <button
                      className="absolute top-2 right-2 p-1.5 bg-white/80 rounded-full shadow"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Heart className="w-4 h-4 text-[#8b5a1e]" />
                    </button>
                  </div>
                  <div className="p-3 flex flex-col gap-1 flex-1">
                    <h3 className="text-sm font-semibold text-[#4b3b27] line-clamp-2 min-h-[2.5rem]">
                      {product.name}
                    </h3>
                    <p className="text-sm font-bold text-[#8b5a1e]">
                      {Number(product.price || 0).toLocaleString("vi-VN")}₫
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

import React, { useEffect, useState } from "react";
import { adminFetch } from "../utils/api";
import ProductVariantsModal from "../components/ProductVariantsModal";

const STATUS_OPTIONS = [
  { value: "active", label: "Đang bán" },
  { value: "inactive", label: "Ngừng bán" },
];


export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  // filter
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterCategory, setFilterCategory] = useState("");

  // modal sản phẩm
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState({
    name: "",
    categoryId: "",
    price: "",
    status: "active",
    description: "",
  });

  // ảnh mới chọn
  const [newImages, setNewImages] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);

  // modal biến thể
  const [variantsOpen, setVariantsOpen] = useState(false);
  const [productForVariants, setProductForVariants] = useState(null);

  // ====== HELPERS API ======

  const uploadImages = async (files) => {
    if (!files || files.length === 0) return [];

    const formData = new FormData();
    files.forEach((file) => {
      formData.append("images", file); // đúng với uploadArray("images")
    });

    const res = await adminFetch("/api/admin/assets/upload", {
      method: "POST",
      body: formData,
    });

    const list = res.result || res || [];
    return list;
  };

  const attachImagesToProduct = async (productId, uploads, withThumbnail = false) => {
    if (!productId || !uploads || uploads.length === 0) return;

    await adminFetch("/api/admin/assets/attach", {
      method: "POST",
      body: JSON.stringify({
        productId,
        uploads,
        withThumbnail,
      }),
    });
  };

  // ====== LOAD DATA ======

  const loadCategories = async () => {
    try {
      const res = await adminFetch("/api/admin/categories");
      const list = res.result || res || [];
      setCategories(list);
    } catch (err) {
      console.error(err);
      alert(err.message || "Không tải được danh mục sản phẩm");
    }
  };

  const loadProducts = async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams();
      if (search.trim()) params.append("search", search.trim());
      if (filterStatus) params.append("status", filterStatus);
      if (filterCategory) params.append("categoryId", filterCategory);

      const query = params.toString() ? `?${params.toString()}` : "";

      const res = await adminFetch(`/api/admin/products${query}`);
      const list = res.result || res || [];
      setProducts(list);
    } catch (err) {
      console.error(err);
      alert(err.message || "Không tải được danh sách sản phẩm");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, filterStatus, filterCategory]);

  const findCategoryName = (categoryId) => {
    const c = categories.find((x) => x._id === (categoryId || ""));
    return c?.name || "-";
  };

  // ====== MODAL SẢN PHẨM: MỞ / ĐÓNG / FORM ======

  const openCreateModal = () => {
    setEditingProduct(null);
    setForm({
      name: "",
      categoryId: categories[0]?._id || "",
      price: "",
      status: "active",
      description: "",
    });
    setNewImages([]);
    setPreviewUrls([]);
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name || "",
      categoryId: product.categoryId || product.category?._id || "",
      price: product.price || product.basePrice || "",
      status: product.status || "active",
      description: product.description || "",
    });
    setNewImages([]);
    setPreviewUrls([]);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setNewImages([]);
    setPreviewUrls([]);
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || []);
    setNewImages(files);

    const urls = files.map((file) => URL.createObjectURL(file));
    setPreviewUrls(urls);
  };

  // ====== SUBMIT SẢN PHẨM (TẠO / SỬA + ẢNH) ======

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      alert("Vui lòng nhập tên sản phẩm");
      return;
    }
    if (!form.categoryId) {
      alert("Vui lòng chọn danh mục");
      return;
    }
    if (!form.price || isNaN(Number(form.price))) {
      alert("Giá phải là số");
      return;
    }

    // payload chuẩn backend: dùng price (nếu backend dùng basePrice thì bạn đổi key)
    const payload = {
      name: form.name,
      categoryId: form.categoryId,
      price: Number(form.price),
      status: form.status,
      description: form.description,
    };

    try {
      // 1) Upload ảnh trước (theo lựa chọn 2B)
      let uploads = [];
      if (newImages.length > 0) {
        uploads = await uploadImages(newImages);
      }

      // 2) Tạo / cập nhật sản phẩm
      let savedProduct;

      if (editingProduct) {
        savedProduct = await adminFetch(
          `/api/admin/products/${editingProduct._id}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          }
        );

        setProducts((prev) =>
          prev.map((p) => (p._id === savedProduct._id ? savedProduct : p))
        );
      } else {
        savedProduct = await adminFetch("/api/admin/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        setProducts((prev) => [...prev, savedProduct]);
      }

      // 3) Attach ảnh (nhiều ảnh, không dùng thumbnail)
      if (uploads.length > 0 && savedProduct?._id) {
        await attachImagesToProduct(savedProduct._id, uploads, false);
      }

      closeModal();
    } catch (err) {
      console.error(err);
      alert(err.message || "Không lưu được sản phẩm");
    }
  };

  // ====== XOÁ SẢN PHẨM ======

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa sản phẩm này?")) return;
    try {
      await adminFetch(`/api/admin/products/${id}`, {
        method: "DELETE",
      });
      setProducts((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      console.error(err);
      alert(err.message || "Không xóa được sản phẩm");
    }
  };

  // ====== RENDER ======

  return (
    <div className="p-4 bg-[#F7D9A7] rounded-lg min-h-full">
      <h2 className="text-2xl font-bold text-[#4b3b27] mb-4">
        Quản lý sản phẩm
      </h2>

      {/* Thanh filter & nút thêm */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <input
          type="text"
          placeholder="Tìm theo tên sản phẩm..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3 py-2 border rounded-md text-sm flex-1 min-w-[200px]"
        />

        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-2 py-2 border rounded-md text-sm"
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-2 py-2 border rounded-md text-sm"
        >
          <option value="">Tất cả trạng thái</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>

        <button
          onClick={openCreateModal}
          className="ml-auto px-3 py-2 bg-[#c97c0c] text-white rounded-md text-sm hover:bg-[#9b5c00]"
        >
          + Thêm sản phẩm
        </button>
      </div>

      {/* Bảng sản phẩm – KHÔNG hiển thị ảnh (theo lựa chọn D) */}
      <div className="bg-white rounded shadow border border-amber-300">
        <div className="p-2 border-b bg-amber-100 text-sm text-[#4b3b27]">
          {loading ? "Đang tải danh sách sản phẩm..." : "Danh sách sản phẩm"}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead className="bg-[#FDE68A] text-[#4b3b27]">
              <tr>
                <th className="border px-2 py-1 text-left">Tên sản phẩm</th>
                <th className="border px-2 py-1 text-left">Danh mục</th>
                <th className="border px-2 py-1 text-right">Giá</th>
                <th className="border px-2 py-1 text-left">Trạng thái</th>
                <th className="border px-2 py-1 text-center w-24">
                  Biến thể
                </th>
                <th className="border px-2 py-1 text-center w-20">Sửa</th>
                <th className="border px-2 py-1 text-center w-20">Xóa</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id} className="hover:bg-amber-50">
                  <td className="border px-2 py-1">{p.name}</td>
                  <td className="border px-2 py-1">
                    {findCategoryName(p.categoryId || p.category?._id)}
                  </td>
                  <td className="border px-2 py-1 text-right">
                    {Number(p.price || p.basePrice || 0).toLocaleString(
                      "vi-VN"
                    )}
                    ₫
                  </td>

                  <td className="border px-2 py-1">
                    {p.status === "active" ? "Đang bán" : "Ngừng bán"}
                  </td>
                  <td className="border px-2 py-1 text-center">
                    <button
                      onClick={() => {
                        setProductForVariants(p);
                        setVariantsOpen(true);
                      }}
                      className="text-[#c97c0c] hover:underline text-xs"
                    >
                      Biến thể
                    </button>
                  </td>
                  <td className="border px-2 py-1 text-center">
                    <button
                      onClick={() => openEditModal(p)}
                      className="text-blue-600 hover:underline text-xs"
                    >
                      Sửa
                    </button>
                  </td>
                  <td className="border px-2 py-1 text-center">
                    <button
                      onClick={() => handleDelete(p._id)}
                      className="text-red-600 hover:underline text-xs"
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
              {products.length === 0 && !loading && (
                <tr>
                  <td
                    className="border px-2 py-3 text-center text-gray-500"
                    colSpan={7}
                  >
                    Chưa có sản phẩm nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL THÊM / SỬA SẢN PHẨM */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-20">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-lg p-4 max-h-[90vh] overflow-auto">
            <h3 className="text-lg font-semibold text-[#4b3b27] mb-3 text-center">
              {editingProduct ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm mới"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-3 text-sm">
              <div>
                <label className="block mb-1 font-medium text-[#4b3b27]">
                  Tên sản phẩm
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="w-full border rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-[#c97c0c]"
                  placeholder="Ví dụ: Áo thun basic, Quần jean ống rộng..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1 font-medium text-[#4b3b27]">
                    Danh mục
                  </label>
                  <select
                    value={form.categoryId}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        categoryId: e.target.value,
                      }))
                    }
                    className="w-full border rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-[#c97c0c]"
                  >
                    <option value="">-- Chọn danh mục --</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block mb-1 font-medium text-[#4b3b27]">
                    Giá (VNĐ)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.price}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, price: e.target.value }))
                    }
                    className="w-full border rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-[#c97c0c]"
                    placeholder="Ví dụ: 199000"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1 font-medium text-[#4b3b27]">
                    Trạng thái
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, status: e.target.value }))
                    }
                    className="w-full border rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-[#c97c0c]"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block mb-1 font-medium text-[#4b3b27]">
                  Mô tả ngắn
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  className="w-full border rounded px-2 py-1 resize-none focus:outline-none focus:ring-2 focus:ring-[#c97c0c]"
                  placeholder="Mô tả ngắn gọn về chất liệu, form dáng, phong cách..."
                />
              </div>

              <div>
                <label className="block mb-1 font-medium text-[#4b3b27]">
                  Hình ảnh sản phẩm
                </label>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full text-sm"
                />
                {previewUrls.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {previewUrls.map((url, idx) => (
                      <img
                        key={idx}
                        src={url}
                        alt="preview"
                        className="w-16 h-16 object-cover rounded border"
                      />
                    ))}
                  </div>
                )}
                <p className="text-[11px] text-gray-500 mt-1">
                  Có thể chọn nhiều ảnh. Ảnh sẽ được upload và gắn với sản phẩm
                  sau khi lưu.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-3 py-1 rounded bg-gray-300 hover:bg-gray-400 text-sm"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-3 py-1 rounded bg-[#c97c0c] text-white hover:bg-[#9b5c00] text-sm"
                >
                  Lưu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL BIẾN THỂ */}
      <ProductVariantsModal
        product={productForVariants}
        open={variantsOpen}
        onClose={() => {
          setVariantsOpen(false);
          setProductForVariants(null);
        }}
      />
    </div>
  );
}

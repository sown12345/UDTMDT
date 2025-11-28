import { useState, useEffect } from "react";

export default function AddProduct({
  setActiveTab,
  products,
  setProducts,
  editingProduct,
  setEditingProduct,
}) {
  const categories = {
    "Thời trang Nam": ["Áo thun", "Quần jean", "Áo khoác"],
    "Thời trang Nữ": ["Đầm", "Váy", "Áo kiểu"],
  };

  const availableSizes = ["S", "M", "L", "XL", "XXL"];
  const availableColors = ["#000000", "#FF0000", "#007BFF", "#00C853", "#FFD600"];

  const [form, setForm] = useState({
    name: "",
    price: "",
    parentCategory: "",
    childCategory: "",
    description: "",
    images: [],
    selectedSizes: [],
    selectedColors: [],
  });

  useEffect(() => {
    if (editingProduct) {
      setForm({
        name: editingProduct.name || "",
        price: editingProduct.price || "",
        parentCategory: editingProduct.category?.parent || "",
        childCategory: editingProduct.category?.child || "",
        description: editingProduct.description || "",
        images: editingProduct.images || [],
        selectedSizes: editingProduct.sizes || [],
        selectedColors: editingProduct.colors || [],
      });
    }
  }, [editingProduct]);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || []);
    const readers = files.map(
      (file) =>
        new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(file);
        })
    );

    Promise.all(readers).then((base64Images) => {
      setForm({ ...form, images: base64Images });
    });
  };

  const toggleSize = (size) => {
    setForm((prev) => ({
      ...prev,
      selectedSizes: prev.selectedSizes.includes(size)
        ? prev.selectedSizes.filter((s) => s !== size)
        : [...prev.selectedSizes, size],
    }));
  };

  const toggleColor = (color) => {
    setForm((prev) => ({
      ...prev,
      selectedColors: prev.selectedColors.includes(color)
        ? prev.selectedColors.filter((c) => c !== color)
        : [...prev.selectedColors, color],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.name || !form.price) {
      alert("Vui lòng nhập đầy đủ thông tin sản phẩm!");
      return;
    }

    if (editingProduct) {
      const updated = products.map((p) =>
        p.id === editingProduct.id
          ? {
              ...p,
              name: form.name,
              price: form.price,
              description: form.description,
              images: form.images,
              category: {
                parent: form.parentCategory,
                child: form.childCategory,
              },
              colors: form.selectedColors,
              sizes: form.selectedSizes,
            }
          : p
      );

      setProducts(updated);
      localStorage.setItem("products", JSON.stringify(updated));
      alert("Cập nhật sản phẩm thành công!");
      setEditingProduct(null);
    } else {
      const newProduct = {
        id: Date.now(),
        name: form.name,
        price: form.price,
        description: form.description,
        images: form.images,
        category: {
          parent: form.parentCategory,
          child: form.childCategory,
        },
        colors: form.selectedColors,
        sizes: form.selectedSizes,
      };

      const updated = [...products, newProduct];
      setProducts(updated);
      localStorage.setItem("products", JSON.stringify(updated));
      alert("Lưu sản phẩm thành công!");
    }

    setActiveTab("products");
  };

  return (
    <div className="bg-yellow-100 flex justify-center min-h-screen">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-xl shadow-lg w-full max-w-5xl text-sm"
      >
        <h2 className="text-xl font-bold mb-5 text-yellow-800 text-center">
          {editingProduct ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm mới"}
        </h2>

        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-2">
            <div>
              <label className="font-medium mb-1 block">Tên sản phẩm</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border p-2 rounded focus:ring focus:ring-yellow-200"
              />
            </div>

            <div>
              <label className="font-medium mb-1 block">Giá sản phẩm</label>
              <input
                type="number"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full border p-2 rounded focus:ring focus:ring-yellow-200"
              />
            </div>

            <div>
              <label className="font-medium mb-1 block">Danh mục cha</label>
              <select
                value={form.parentCategory}
                onChange={(e) =>
                  setForm({
                    ...form,
                    parentCategory: e.target.value,
                    childCategory: "",
                  })
                }
                className="w-full border p-2 rounded bg-white"
              >
                <option value="">-- Chọn danh mục cha --</option>
                {Object.keys(categories).map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-medium mb-1 block">Danh mục con</label>
              <select
                value={form.childCategory}
                onChange={(e) =>
                  setForm({ ...form, childCategory: e.target.value })
                }
                disabled={!form.parentCategory}
                className="w-full border p-2 rounded bg-white disabled:bg-gray-100"
              >
                <option value="">-- Chọn danh mục con --</option>
                {form.parentCategory &&
                  categories[form.parentCategory]?.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="font-medium mb-1 block">Mô tả sản phẩm</label>
              <textarea
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Nhập mô tả chi tiết..."
                className="w-full h-28 border p-2 rounded resize-none focus:ring focus:ring-yellow-200"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="font-medium mb-1 block text-yellow-800">Chọn size</label>
              <div className="flex flex-wrap gap-2">
                {availableSizes.map((size) => {
                  const isSelected = form.selectedSizes.includes(size);
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => toggleSize(size)}
                      className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-all duration-200 ${
                        isSelected
                          ? "bg-yellow-700 text-white border-yellow-800 ring-2 ring-yellow-400 scale-105"
                          : "bg-yellow-100 text-yellow-900 border-yellow-300 hover:bg-yellow-200"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="font-medium mb-1 block">Chọn màu sắc</label>
              <div className="flex gap-3 flex-wrap">
                {availableColors.map((color) => {
                  const isSelected = form.selectedColors.includes(color);
                  return (
                    <button
                      key={color}
                      type="button"
                      onClick={() => toggleColor(color)}
                      className={`w-8 h-8 rounded-full border-2 transition-all duration-200 ${
                        isSelected
                          ? "border-yellow-700 ring-2 ring-yellow-600 scale-110"
                          : "border-gray-300 hover:scale-105"
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  );
                })}
              </div>
            </div>

            <div>
              <label className="font-medium mb-1 block">Ảnh sản phẩm</label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageChange}
                className="w-full border p-2 rounded bg-gray-50"
              />
              {form.images.length > 0 && (
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {form.images.map((img, i) => (
                    <img
                      key={i}
                      src={img}
                      alt=""
                      className="w-full h-20 object-cover rounded border"
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="pt-2 text-right">
              <button
                type="submit"
                className="bg-yellow-700 text-white px-6 py-2 rounded hover:bg-yellow-800 transition"
              >
                {editingProduct ? "Cập nhật sản phẩm" : "Lưu sản phẩm"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

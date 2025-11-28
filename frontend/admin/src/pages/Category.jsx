import React, { useEffect, useState } from "react";
import { adminFetch } from "../utils/api";

const STATUS_OPTIONS = [
  { value: "active", label: "Đang hoạt động" },
  { value: "inactive", label: "Ngừng hoạt động" },
];

export default function Category() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    parentId: "",
    status: "active",
  });

  // ------- HÀM PHỤ TRỢ -------

  const slugify = (str) => {
    return str
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9\-áàạảãăằắặẳẵâầấậẩẫéèẹẻẽêềếệểễóòọỏõôồốộổỗơờớợởỡíìịỉĩúùụủũưừứựửữýỳỵỷỹđ]/g, "");
  };

  const findParentName = (parentId) => {
    if (!parentId) return "-";
    const parent = categories.find((c) => c._id === parentId);
    return parent ? parent.name : "-";
  };

  // ------- LOAD DANH MỤC -------

  const loadCategories = async () => {
    try {
      setLoading(true);
      const res = await adminFetch("/api/admin/categories");
      const list = res.result || res || [];
      setCategories(list);
    } catch (err) {
      alert(err.message || "Không tải được danh sách danh mục");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  // ------- MỞ / ĐÓNG MODAL -------

  const openCreateModal = () => {
    setEditingCategory(null);
    setForm({
      name: "",
      slug: "",
      parentId: "",
      status: "active",
    });
    setShowModal(true);
  };

  const openEditModal = (cat) => {
    setEditingCategory(cat);
    setForm({
      name: cat.name || "",
      slug: cat.slug || "",
      parentId: cat.parentId || "",
      status: cat.status || "active",
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
  };

  // ------- SUBMIT FORM -------

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      alert("Vui lòng nhập tên danh mục");
      return;
    }

    const payload = {
      name: form.name,
      slug: form.slug || slugify(form.name),
      parentId: form.parentId || null,
      status: form.status,
    };

    try {
      if (editingCategory) {
        const updated = await adminFetch(
          `/api/admin/categories/${editingCategory._id}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          }
        );
        setCategories((prev) =>
          prev.map((c) => (c._id === updated._id ? updated : c))
        );
      } else {
        const created = await adminFetch("/api/admin/categories", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setCategories((prev) => [...prev, created]);
      }
      setShowModal(false);
    } catch (err) {
      alert(err.message || "Không lưu được danh mục");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa danh mục này?")) return;
    try {
      await adminFetch(`/api/admin/categories/${id}`, {
        method: "DELETE",
      });
      setCategories((prev) => prev.filter((c) => c._id !== id));
    } catch (err) {
      alert(err.message || "Không xóa được danh mục");
    }
  };

  // ------- RENDER -------

  return (
    <div className="p-4 bg-[#F7D9A7] rounded-lg min-h-full">
      <h2 className="text-2xl font-bold text-[#4b3b27] mb-4">
        Quản lý danh mục sản phẩm
      </h2>

      <div className="flex justify-between items-center mb-3 gap-2">
        <p className="text-sm text-[#4b3b27]">
          Quản lý hệ thống danh mục cha – con cho sản phẩm trên website.
        </p>
        <button
          onClick={openCreateModal}
          className="px-3 py-2 text-sm bg-[#c97c0c] text-white rounded hover:bg-[#9b5c00]"
        >
          + Thêm danh mục
        </button>
      </div>

      <div className="bg-white rounded shadow border border-amber-300">
        <div className="p-2 border-b bg-amber-100 text-sm text-[#4b3b27]">
          {loading ? "Đang tải danh sách..." : "Danh sách danh mục"}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead className="bg-[#FDE68A] text-[#4b3b27]">
              <tr>
                <th className="border px-2 py-1 text-left">Tên danh mục</th>
                <th className="border px-2 py-1 text-left">Slug</th>
                <th className="border px-2 py-1 text-left">Danh mục cha</th>
                <th className="border px-2 py-1 text-left">Trạng thái</th>
                <th className="border px-2 py-1 text-center w-20">Sửa</th>
                <th className="border px-2 py-1 text-center w-20">Xóa</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat._id} className="hover:bg-amber-50">
                  <td className="border px-2 py-1">{cat.name}</td>
                  <td className="border px-2 py-1 text-xs text-gray-700">
                    {cat.slug}
                  </td>
                  <td className="border px-2 py-1">
                    {findParentName(cat.parentId)}
                  </td>
                  <td className="border px-2 py-1">
                    {cat.status === "active" ? "Hoạt động" : "Ngừng"}
                  </td>
                  <td className="border px-2 py-1 text-center">
                    <button
                      onClick={() => openEditModal(cat)}
                      className="text-blue-600 hover:underline text-xs"
                    >
                      Sửa
                    </button>
                  </td>
                  <td className="border px-2 py-1 text-center">
                    <button
                      onClick={() => handleDelete(cat._id)}
                      className="text-red-600 hover:underline text-xs"
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && !loading && (
                <tr>
                  <td
                    className="border px-2 py-3 text-center text-gray-500"
                    colSpan={6}
                  >
                    Chưa có danh mục nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL THÊM / SỬA */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-20">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-4">
            <h3 className="text-lg font-semibold text-[#4b3b27] mb-3 text-center">
              {editingCategory ? "Chỉnh sửa danh mục" : "Thêm danh mục mới"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-3 text-sm">
              <div>
                <label className="block mb-1 font-medium text-[#4b3b27]">
                  Tên danh mục
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) =>
                    setForm((prev) => {
                      const newName = e.target.value;
                      return {
                        ...prev,
                        name: newName,
                        slug: prev.slug || slugify(newName),
                      };
                    })
                  }
                  className="w-full border rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-[#c97c0c]"
                  placeholder="Ví dụ: Áo thun, Quần jean..."
                />
              </div>

              <div>
                <label className="block mb-1 font-medium text-[#4b3b27]">
                  Slug (đường dẫn SEO)
                </label>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, slug: e.target.value }))
                  }
                  className="w-full border rounded px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-[#c97c0c]"
                  placeholder="Tự sinh từ tên, có thể chỉnh sửa"
                />
                <p className="text-[11px] text-gray-500 mt-1">
                  Ví dụ: <code>ao-thun-nam</code>
                </p>
              </div>

              <div>
                <label className="block mb-1 font-medium text-[#4b3b27]">
                  Danh mục cha
                </label>
                <select
                  value={form.parentId}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, parentId: e.target.value }))
                  }
                  className="w-full border rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-[#c97c0c]"
                >
                  <option value="">-- Không có (danh mục gốc) --</option>
                  {categories
                    .filter((c) => !editingCategory || c._id !== editingCategory._id)
                    .map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                </select>
              </div>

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
    </div>
  );
}

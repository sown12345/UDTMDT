import React, { useEffect, useState } from "react";
import { adminFetch } from "../utils/api";

const STATUS_OPTIONS = [
  { value: "active", label: "Đang hoạt động" },
  { value: "inactive", label: "Ngừng hoạt động" },
];

export default function Color() {
  const [colors, setColors] = useState([]);
  const [loading, setLoading] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [editingColor, setEditingColor] = useState(null);
  const [form, setForm] = useState({
    name: "",
    code: "#000000",
    status: "active",
  });

  // ------- LOAD DANH SÁCH MÀU -------

  const loadColors = async () => {
    try {
      setLoading(true);
      const res = await adminFetch("/api/admin/colors");
      const list = res.result || res || [];
      setColors(list);
    } catch (err) {
      alert(err.message || "Không tải được danh sách màu sắc");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadColors();
  }, []);

  // ------- MỞ / ĐÓNG MODAL -------

  const openCreateModal = () => {
    setEditingColor(null);
    setForm({
      name: "",
      code: "#000000",
      status: "active",
    });
    setShowModal(true);
  };

  const openEditModal = (color) => {
    setEditingColor(color);
    setForm({
      name: color.name || "",
      code: color.code || "#000000",
      status: color.status || "active",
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
      alert("Vui lòng nhập tên màu");
      return;
    }

    const payload = {
      name: form.name,
      code: form.code,
      status: form.status, // phải là "active" / "inactive" (chữ thường)
    };

    try {
      if (editingColor) {
        const updated = await adminFetch(
          `/api/admin/colors/${editingColor._id}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          }
        );
        setColors((prev) =>
          prev.map((c) => (c._id === updated._id ? updated : c))
        );
      } else {
        const created = await adminFetch("/api/admin/colors", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setColors((prev) => [...prev, created]);
      }
      setShowModal(false);
    } catch (err) {
      alert(err.message || "Không lưu được màu sắc");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa màu này?")) return;
    try {
      await adminFetch(`/api/admin/colors/${id}`, {
        method: "DELETE",
      });
      setColors((prev) => prev.filter((c) => c._id !== id));
    } catch (err) {
      alert(err.message || "Không xóa được màu sắc");
    }
  };

  // ------- RENDER -------

  return (
    <div className="p-4 bg-[#F7D9A7] rounded-lg min-h-full">
      <h2 className="text-2xl font-bold text-[#4b3b27] mb-4">
        Quản lý màu sắc sản phẩm
      </h2>

      <div className="flex justify-between items-center mb-3 gap-2">
        <p className="text-sm text-[#4b3b27]">
          Thêm, chỉnh sửa và quản lý các màu sắc dùng cho biến thể sản phẩm.
        </p>
        <button
          onClick={openCreateModal}
          className="px-3 py-2 text-sm bg-[#c97c0c] text-white rounded hover:bg-[#9b5c00]"
        >
          + Thêm màu sắc
        </button>
      </div>

      <div className="bg-white rounded shadow border border-amber-300">
        <div className="p-2 border-b bg-amber-100 text-sm text-[#4b3b27]">
          {loading ? "Đang tải danh sách..." : "Danh sách màu sắc"}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead className="bg-[#FDE68A] text-[#4b3b27]">
              <tr>
                <th className="border px-2 py-1 text-left">Tên màu</th>
                <th className="border px-2 py-1 text-left">Mã màu (hex)</th>
                <th className="border px-2 py-1 text-center">Xem</th>
                <th className="border px-2 py-1 text-left">Trạng thái</th>
                <th className="border px-2 py-1 text-center w-20">Sửa</th>
                <th className="border px-2 py-1 text-center w-20">Xóa</th>
              </tr>
            </thead>
            <tbody>
              {colors.map((color) => (
                <tr key={color._id} className="hover:bg-amber-50">
                  <td className="border px-2 py-1">{color.name}</td>
                  <td className="border px-2 py-1 font-mono text-xs">
                    {color.code}
                  </td>
                  <td className="border px-2 py-1 text-center">
                    <span
                      className="inline-block w-6 h-6 rounded border"
                      style={{ backgroundColor: color.code }}
                    />
                  </td>
                  <td className="border px-2 py-1">
                    {color.status === "active" ? "Hoạt động" : "Ngừng"}
                  </td>
                  <td className="border px-2 py-1 text-center">
                    <button
                      onClick={() => openEditModal(color)}
                      className="text-blue-600 hover:underline text-xs"
                    >
                      Sửa
                    </button>
                  </td>
                  <td className="border px-2 py-1 text-center">
                    <button
                      onClick={() => handleDelete(color._id)}
                      className="text-red-600 hover:underline text-xs"
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
              {colors.length === 0 && !loading && (
                <tr>
                  <td
                    className="border px-2 py-3 text-center text-gray-500"
                    colSpan={6}
                  >
                    Chưa có màu nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL THÊM / SỬA MÀU */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-20">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-4">
            <h3 className="text-lg font-semibold text-[#4b3b27] mb-3 text-center">
              {editingColor ? "Chỉnh sửa màu sắc" : "Thêm màu sắc mới"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-3 text-sm">
              <div>
                <label className="block mb-1 font-medium text-[#4b3b27]">
                  Tên màu
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="w-full border rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-[#c97c0c]"
                  placeholder="Ví dụ: Đỏ, Xanh dương..."
                />
              </div>

              <div>
                <label className="block mb-1 font-medium text-[#4b3b27]">
                  Mã màu (hex)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={form.code}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, code: e.target.value }))
                    }
                    className="w-10 h-10 border rounded cursor-pointer"
                  />
                  <input
                    type="text"
                    value={form.code}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, code: e.target.value }))
                    }
                    className="flex-1 border rounded px-2 py-1 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-[#c97c0c]"
                    placeholder="#ffffff"
                  />
                </div>
                <p className="text-[11px] text-gray-500 mt-1">
                  Mã màu dạng hex, ví dụ <code>#ff0000</code> là màu đỏ.
                </p>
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

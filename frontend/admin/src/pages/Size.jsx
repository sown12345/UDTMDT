import React, { useEffect, useState } from "react";
import { adminFetch } from "../utils/api";

const STATUS_OPTIONS = [
  { value: "active", label: "Đang hoạt động" },
  { value: "inactive", label: "Ngừng hoạt động" },
];

export default function Size() {
  const [sizes, setSizes] = useState([]);
  const [loading, setLoading] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [editingSize, setEditingSize] = useState(null);
  const [form, setForm] = useState({
    name: "",
    status: "active",
  });

  // ------- LOAD DANH SÁCH KÍCH THƯỚC -------

  const loadSizes = async () => {
    try {
      setLoading(true);
      const res = await adminFetch("/api/admin/sizes");
      const list = res.result || res || [];
      setSizes(list);
    } catch (err) {
      alert(err.message || "Không tải được danh sách kích thước");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSizes();
  }, []);

  // ------- MỞ / ĐÓNG MODAL -------

  const openCreateModal = () => {
    setEditingSize(null);
    setForm({
      name: "",
      status: "active",
    });
    setShowModal(true);
  };

  const openEditModal = (size) => {
    setEditingSize(size);
    setForm({
      name: size.name || "",
      status: size.status || "active",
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
      alert("Vui lòng nhập tên kích thước");
      return;
    }

    const payload = {
      name: form.name,
      status: form.status, // "active" / "inactive"
    };

    try {
      if (editingSize) {
        const updated = await adminFetch(
          `/api/admin/sizes/${editingSize._id}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          }
        );
        setSizes((prev) =>
          prev.map((s) => (s._id === updated._id ? updated : s))
        );
      } else {
        const created = await adminFetch("/api/admin/sizes", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setSizes((prev) => [...prev, created]);
      }
      setShowModal(false);
    } catch (err) {
      alert(err.message || "Không lưu được kích thước");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa kích thước này?")) return;
    try {
      await adminFetch(`/api/admin/sizes/${id}`, {
        method: "DELETE",
      });
      setSizes((prev) => prev.filter((s) => s._id !== id));
    } catch (err) {
      alert(err.message || "Không xóa được kích thước");
    }
  };

  // ------- RENDER -------

  return (
    <div className="p-4 bg-[#F7D9A7] rounded-lg min-h-full">
      <h2 className="text-2xl font-bold text-[#4b3b27] mb-4">
        Quản lý kích thước sản phẩm
      </h2>

      <div className="flex justify-between items-center mb-3 gap-2">
        <p className="text-sm text-[#4b3b27]">
          Thêm, chỉnh sửa và quản lý các kích thước (S, M, L, XL, ...) cho sản
          phẩm.
        </p>
        <button
          onClick={openCreateModal}
          className="px-3 py-2 text-sm bg-[#c97c0c] text-white rounded hover:bg-[#9b5c00]"
        >
          + Thêm kích thước
        </button>
      </div>

      <div className="bg-white rounded shadow border border-amber-300">
        <div className="p-2 border-b bg-amber-100 text-sm text-[#4b3b27]">
          {loading ? "Đang tải danh sách..." : "Danh sách kích thước"}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead className="bg-[#FDE68A] text-[#4b3b27]">
              <tr>
                <th className="border px-2 py-1 text-left">Tên kích thước</th>
                <th className="border px-2 py-1 text-left">Trạng thái</th>
                <th className="border px-2 py-1 text-center w-20">Sửa</th>
                <th className="border px-2 py-1 text-center w-20">Xóa</th>
              </tr>
            </thead>
            <tbody>
              {sizes.map((size) => (
                <tr key={size._id} className="hover:bg-amber-50">
                  <td className="border px-2 py-1">{size.name}</td>
                  <td className="border px-2 py-1">
                    {size.status === "active" ? "Hoạt động" : "Ngừng"}
                  </td>
                  <td className="border px-2 py-1 text-center">
                    <button
                      onClick={() => openEditModal(size)}
                      className="text-blue-600 hover:underline text-xs"
                    >
                      Sửa
                    </button>
                  </td>
                  <td className="border px-2 py-1 text-center">
                    <button
                      onClick={() => handleDelete(size._id)}
                      className="text-red-600 hover:underline text-xs"
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
              {sizes.length === 0 && !loading && (
                <tr>
                  <td
                    className="border px-2 py-3 text-center text-gray-500"
                    colSpan={4}
                  >
                    Chưa có kích thước nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL THÊM / SỬA KÍCH THƯỚC */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-20">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-4">
            <h3 className="text-lg font-semibold text-[#4b3b27] mb-3 text-center">
              {editingSize ? "Chỉnh sửa kích thước" : "Thêm kích thước mới"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-3 text-sm">
              <div>
                <label className="block mb-1 font-medium text-[#4b3b27]">
                  Tên kích thước
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="w-full border rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-[#c97c0c]"
                  placeholder="Ví dụ: S, M, L, XL..."
                />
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

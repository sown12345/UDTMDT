import React, { useEffect, useState } from "react";
import { adminFetch } from "../utils/api";

export default function ProductVariantsModal({ product, open, onClose }) {
    const [loading, setLoading] = useState(false);
    const [variants, setVariants] = useState([]);
    const [colors, setColors] = useState([]);
    const [sizes, setSizes] = useState([]);

    const [editingVariant, setEditingVariant] = useState(null);
    const [form, setForm] = useState({
        colorId: "",
        sizeId: "",
        stock: "",
    });

    useEffect(() => {
        if (!open || !product?._id) return;

        const fetchAll = async () => {
            try {
                setLoading(true);
                const [colorRes, sizeRes, variantRes] = await Promise.all([
                    adminFetch("/api/admin/colors"),
                    adminFetch("/api/admin/sizes"),
                    adminFetch(`/api/admin/product-items?productId=${product._id}`),
                ]);

                setColors(colorRes.result || colorRes || []);
                setSizes(sizeRes.result || sizeRes || []);
                setVariants(variantRes.result || variantRes || []);

                // set default cho form nếu chưa có
                setForm((prev) => ({
                    colorId: prev.colorId || (colorRes.result || colorRes || [])[0]?._id || "",
                    sizeId: prev.sizeId || (sizeRes.result || sizeRes || [])[0]?._id || "",
                    stock: "",
                }));
            } catch (err) {
                console.error(err);
                alert(err.message || "Không tải được dữ liệu biến thể");
            } finally {
                setLoading(false);
            }
        };

        fetchAll();
    }, [open, product]);

    const resetForm = () => {
        setEditingVariant(null);
        setForm({
            colorId: colors[0]?._id || "",
            sizeId: sizes[0]?._id || "",
            stock: "",
        });
    };

    const openEdit = (v) => {
        setEditingVariant(v);
        setForm({
            colorId: typeof v.color === "object" ? v.color._id : v.colorId || "",
            sizeId: typeof v.size === "object" ? v.size._id : v.sizeId || "",
            stock: v.stock || "",
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.colorId || !form.sizeId) {
            alert("Vui lòng chọn màu và kích thước");
            return;
        }
        if (!form.stock || isNaN(Number(form.stock))) {
            alert("Tồn kho phải là số");
            return;
        }

        const payload = {
            productId: product._id,
            color: form.colorId,
            size: form.sizeId,
            stock: Number(form.stock),
        };

        try {
            if (editingVariant) {
                const updated = await adminFetch(
                    `/api/admin/product-items/${editingVariant._id}`,
                    {
                        method: "PATCH",
                        body: JSON.stringify(payload),
                    }
                );
                setVariants((prev) =>
                    prev.map((v) => (v._id === updated._id ? updated : v))
                );
            } else {
                const created = await adminFetch("/api/admin/product-items", {
                    method: "POST",
                    body: JSON.stringify(payload),
                });
                setVariants((prev) => [...prev, created]);
            }
            resetForm();
        } catch (err) {
            console.error(err);
            alert(err.message || "Không lưu được biến thể");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Xóa biến thể này?")) return;
        try {
            await adminFetch(`/api/admin/product-items/${id}`, {
                method: "DELETE",
            });
            setVariants((prev) => prev.filter((v) => v._id !== id));
        } catch (err) {
            console.error(err);
            alert(err.message || "Không xóa được biến thể");
        }
    };

    const findColorName = (variant) => {
        if (variant.color && typeof variant.color === "object") {
            return variant.color.name;
        }
        const c = colors.find((x) => x._id === variant.colorId);
        return c?.name || "-";
    };

    const findSizeName = (variant) => {
        if (variant.size && typeof variant.size === "object") {
            return variant.size.name;
        }
        const s = sizes.find((x) => x._id === variant.sizeId);
        return s?.name || "-";
    };

    if (!open || !product) return null;

    return (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-30">
            <div className="bg-white rounded-lg shadow-lg w-full max-w-3xl p-4 max-h-[90vh] overflow-auto">
                <h3 className="text-lg font-semibold text-[#4b3b27] mb-2 text-center">
                    Biến thể & tồn kho: {product.name}
                </h3>

                {loading && (
                    <p className="text-xs text-gray-600 mb-2">Đang tải dữ liệu...</p>
                )}

                {/* Form thêm / sửa */}
                <div className="bg-[#FEF3C7] border border-amber-300 rounded p-3 mb-3 text-sm">
                    <h4 className="font-semibold text-[#92400E] mb-2">
                        {editingVariant ? "Sửa biến thể" : "Thêm biến thể mới"}
                    </h4>
                    <form
                        onSubmit={handleSubmit}
                        className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
                    >
                        <div>
                            <label className="block mb-1 text-xs font-medium text-[#4b3b27]">
                                Màu sắc
                            </label>
                            <select
                                value={form.colorId}
                                onChange={(e) =>
                                    setForm((prev) => ({ ...prev, colorId: e.target.value }))
                                }
                                className="w-full border rounded px-2 py-1 text-xs"
                            >
                                {colors.map((c) => (
                                    <option key={c._id} value={c._id}>
                                        {c.name}
                                    </option>
                                ))}
                                {colors.length === 0 && (
                                    <option value="">Chưa có màu</option>
                                )}
                            </select>
                        </div>

                        <div>
                            <label className="block mb-1 text-xs font-medium text-[#4b3b27]">
                                Kích thước
                            </label>
                            <select
                                value={form.sizeId}
                                onChange={(e) =>
                                    setForm((prev) => ({ ...prev, sizeId: e.target.value }))
                                }
                                className="w-full border rounded px-2 py-1 text-xs"
                            >
                                {sizes.map((s) => (
                                    <option key={s._id} value={s._id}>
                                        {s.name}
                                    </option>
                                ))}
                                {sizes.length === 0 && (
                                    <option value="">Chưa có kích thước</option>
                                )}
                            </select>
                        </div>

                        <div>
                            <label className="block mb-1 text-xs font-medium text-[#4b3b27]">
                                Tồn kho
                            </label>
                            <input
                                type="number"
                                min="0"
                                value={form.stock}
                                onChange={(e) =>
                                    setForm((prev) => ({ ...prev, stock: e.target.value }))
                                }
                                className="w-full border rounded px-2 py-1 text-xs"
                                placeholder="VD: 10"
                            />
                        </div>

                        <div className="md:col-span-4 flex gap-2 justify-end mt-2">
                            <button
                                type="button"
                                onClick={resetForm}
                                className="px-3 py-1 rounded bg-gray-200 text-xs"
                            >
                                Mới
                            </button>
                            <button
                                type="submit"
                                className="px-3 py-1 rounded bg-[#c97c0c] text-white text-xs"
                            >
                                Lưu biến thể
                            </button>
                        </div>
                    </form>
                </div>

                {/* Bảng biến thể */}
                <div className="bg-white border border-amber-300 rounded text-xs">
                    <div className="p-2 border-b bg-amber-100 text-[#4b3b27]">
                        Danh sách biến thể
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse">
                            <thead className="bg-[#FDE68A] text-[#4b3b27]">
                                <tr>
                                    <th className="border px-2 py-1 text-left">Màu</th>
                                    <th className="border px-2 py-1 text-left">Kích thước</th>
                                    <th className="border px-2 py-1 text-right">Tồn kho</th>
                                    <th className="border px-2 py-1 text-center w-20">Sửa</th>
                                    <th className="border px-2 py-1 text-center w-20">Xóa</th>
                                </tr>
                            </thead>
                            <tbody>
                                {variants.map((v) => (
                                    <tr key={v._id} className="hover:bg-amber-50">
                                        <td className="border px-2 py-1">{findColorName(v)}</td>
                                        <td className="border px-2 py-1">{findSizeName(v)}</td>
                                        <td className="border px-2 py-1 text-right">
                                            {v.stock ?? 0}
                                        </td>
                                        <td className="border px-2 py-1 text-center">
                                            <button
                                                onClick={() => openEdit(v)}
                                                className="text-blue-600 hover:underline"
                                            >
                                                Sửa
                                            </button>
                                        </td>
                                        <td className="border px-2 py-1 text-center">
                                            <button
                                                onClick={() => handleDelete(v._id)}
                                                className="text-red-600 hover:underline"
                                            >
                                                Xóa
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {variants.length === 0 && !loading && (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="border px-2 py-3 text-center text-gray-500"
                                        >
                                            Chưa có biến thể nào.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="flex justify-end mt-3">
                    <button
                        onClick={onClose}
                        className="px-3 py-1 rounded bg-gray-300 hover:bg-gray-400 text-sm"
                    >
                        Đóng
                    </button>
                </div>
            </div>
        </div>
    );
}

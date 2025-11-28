import React, { useEffect, useState } from "react";
import { FaPlus, FaEdit, FaTrash } from "react-icons/fa";
import { adminFetch } from "../utils/api";

const STATUS_OPTIONS = [
  { value: "active", label: "Đang hoạt động" },
  { value: "inactive", label: "Ngừng hoạt động" },
];

const PERMISSION_OPTIONS = [
  {
    group: "Sản phẩm",
    items: [
      { value: "product:read", label: "Xem sản phẩm" },
      { value: "product:create", label: "Tạo sản phẩm" },
      { value: "product:update", label: "Sửa sản phẩm" },
      { value: "product:delete", label: "Xóa sản phẩm" },
    ],
  },
  {
    group: "Danh mục & Thuộc tính",
    items: [
      { value: "category:read", label: "Xem danh mục" },
      { value: "category:create", label: "Tạo danh mục" },
      { value: "category:update", label: "Sửa danh mục" },
      { value: "category:delete", label: "Xóa danh mục" },
      { value: "color:read", label: "Xem màu sắc" },
      { value: "color:create", label: "Tạo màu sắc" },
      { value: "color:update", label: "Sửa màu sắc" },
      { value: "color:delete", label: "Xóa màu sắc" },
      { value: "size:read", label: "Xem kích thước" },
      { value: "size:create", label: "Tạo kích thước" },
      { value: "size:update", label: "Sửa kích thước" },
      { value: "size:delete", label: "Xóa kích thước" },
    ],
  },
  {
    group: "Đơn hàng & Khách hàng",
    items: [
      { value: "customer:read", label: "Xem khách hàng" },
      { value: "customer:create", label: "Tạo khách hàng" },
      { value: "customer:update", label: "Sửa khách hàng" },
      { value: "customer:delete", label: "Xóa khách hàng" },
      { value: "order:read", label: "Xem đơn hàng" },
      { value: "order:create", label: "Tạo đơn hàng" },
      { value: "order:update", label: "Cập nhật đơn hàng" },
      { value: "order:delete", label: "Xóa đơn hàng" },
    ],
  },
  {
    group: "Tài khoản & Quyền",
    items: [
      { value: "account:read", label: "Xem tài khoản" },
      { value: "account:create", label: "Tạo tài khoản" },
      { value: "account:update", label: "Sửa tài khoản" },
      { value: "account:delete", label: "Xóa tài khoản" },
      { value: "role:read", label: "Xem nhóm quyền" },
      { value: "role:create", label: "Tạo nhóm quyền" },
      { value: "role:update", label: "Sửa nhóm quyền" },
      { value: "role:delete", label: "Xóa nhóm quyền" },
    ],
  },
];

export default function Account() {
  const [roles, setRoles] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(false);

  const [showRoleModal, setShowRoleModal] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [roleForm, setRoleForm] = useState({
    name: "",
    description: "",
    status: "active",
    permission: [],
  });

  const [showAccountModal, setShowAccountModal] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [accountForm, setAccountForm] = useState({
    fullName: "",
    email: "",
    username: "",
    password: "",
    roleId: "",
    status: "active",
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [roleRes, accRes] = await Promise.all([
        adminFetch("/api/admin/roles"),
        adminFetch("/api/admin/accounts"),
      ]);

      setRoles(roleRes.result || roleRes || []);
      setAccounts(accRes.result || accRes || []);
    } catch (err) {
      alert(err.message || "Không tải được dữ liệu tài khoản/quyền");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // ---------- ROLE HANDLERS ----------

  const openCreateRole = () => {
    setEditingRole(null);
    setRoleForm({
      name: "",
      description: "",
      status: "active",
      permission: [],
    });
    setShowRoleModal(true);
  };

  const openEditRole = (role) => {
    setEditingRole(role);
    setRoleForm({
      name: role.name || "",
      description: role.description || "",
      status: role.status || "active",
      permission: Array.isArray(role.permission) ? role.permission : [],
    });
    setShowRoleModal(true);
  };

  const togglePermission = (value) => {
    setRoleForm((prev) => {
      const exists = prev.permission.includes(value);
      return {
        ...prev,
        permission: exists
          ? prev.permission.filter((p) => p !== value)
          : [...prev.permission, value],
      };
    });
  };

  const saveRole = async (e) => {
    e.preventDefault();
    if (!roleForm.name.trim()) {
      alert("Vui lòng nhập tên nhóm quyền");
      return;
    }

    try {
      if (editingRole) {
        const updated = await adminFetch(
          `/api/admin/roles/${editingRole._id}`,
          {
            method: "PATCH",
            body: JSON.stringify(roleForm),
          }
        );
        setRoles((prev) =>
          prev.map((r) => (r._id === updated._id ? updated : r))
        );
      } else {
        const created = await adminFetch("/api/admin/roles", {
          method: "POST",
          body: JSON.stringify(roleForm),
        });
        setRoles((prev) => [...prev, created]);
      }
      setShowRoleModal(false);
    } catch (err) {
      alert(err.message || "Không lưu được nhóm quyền");
    }
  };

  const deleteRole = async (roleId) => {
    if (!window.confirm("Bạn có chắc muốn xóa nhóm quyền này?")) return;
    try {
      await adminFetch(`/api/admin/roles/${roleId}`, {
        method: "DELETE",
      });
      setRoles((prev) => prev.filter((r) => r._id !== roleId));
    } catch (err) {
      alert(err.message || "Không xóa được nhóm quyền");
    }
  };

  // ---------- ACCOUNT HANDLERS ----------

  const openCreateAccount = () => {
    setEditingAccount(null);
    setAccountForm({
      fullName: "",
      email: "",
      username: "",
      password: "",
      roleId: roles[0]?._id || "",
      status: "active",
    });
    setShowAccountModal(true);
  };

  const openEditAccount = (acc) => {
    setEditingAccount(acc);
    setAccountForm({
      fullName: acc.fullname || acc.fullName || "",
      email: acc.email || "",
      username: acc.username || "",
      password: "",
      roleId:
        typeof acc.roles === "object" && acc.roles?._id
          ? acc.roles._id
          : acc.roles || "",
      status: acc.status || "active",
    });
    setShowAccountModal(true);
  };

  const saveAccount = async (e) => {
    e.preventDefault();
    if (!accountForm.email.trim()) {
      alert("Vui lòng nhập email");
      return;
    }
    if (!editingAccount && !accountForm.password.trim()) {
      alert("Vui lòng nhập mật khẩu cho tài khoản mới");
      return;
    }

    const payload = {
      email: accountForm.email,
      username: accountForm.username,
      fullName: accountForm.fullName,
      roles: accountForm.roleId,
      status: accountForm.status,
    };
    if (accountForm.password.trim()) {
      payload.password = accountForm.password;
    }

    try {
      if (editingAccount) {
        const updated = await adminFetch(
          `/api/admin/accounts/${editingAccount._id}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          }
        );
        setAccounts((prev) =>
          prev.map((a) => (a._id === updated._id ? updated : a))
        );
      } else {
        await adminFetch("/api/admin/accounts", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        // Reload để có data đã populate roles
        await loadData();
      }
      setShowAccountModal(false);
    } catch (err) {
      alert(err.message || "Không lưu được tài khoản");
    }
  };

  const deleteAccount = async (accId) => {
    if (!window.confirm("Bạn có chắc muốn xóa tài khoản này?")) return;
    try {
      await adminFetch(`/api/admin/accounts/${accId}`, {
        method: "DELETE",
      });
      setAccounts((prev) => prev.filter((a) => a._id !== accId));
    } catch (err) {
      alert(err.message || "Không xóa được tài khoản");
    }
  };

  const findRoleName = (acc) => {
    if (acc.roles && typeof acc.roles === "object") {
      return acc.roles.name || "";
    }
    const r = roles.find((x) => x._id === acc.roles);
    return r?.name || "";
  };

  return (
    <div className="bg-[#fdf3d7] p-4 rounded-lg shadow-inner border border-yellow-300 text-sm">
      <h2 className="text-xl font-bold mb-3 text-[#8b5a1e]">
        Quản lý tài khoản & nhóm quyền
      </h2>

      {loading && (
        <p className="text-xs text-gray-600 mb-2">Đang tải dữ liệu...</p>
      )}

      {/* Nút thao tác */}
      <div className="flex flex-wrap gap-2 mb-4">
        <button
          onClick={openCreateAccount}
          className="flex items-center gap-1 bg-yellow-600 text-white px-3 py-1.5 rounded hover:bg-yellow-700"
        >
          <FaPlus size={12} /> Thêm tài khoản
        </button>
        <button
          onClick={openCreateRole}
          className="flex items-center gap-1 bg-emerald-600 text-white px-3 py-1.5 rounded hover:bg-emerald-700"
        >
          <FaPlus size={12} /> Thêm nhóm quyền
        </button>
      </div>

      {/* Hai bảng: tài khoản + quyền */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Bảng tài khoản */}
        <div className="bg-white shadow rounded-lg p-3 border border-yellow-300 text-xs">
          <h3 className="text-base font-semibold mb-2 text-yellow-800">
            Danh sách tài khoản
          </h3>
          <table className="w-full border border-gray-300 rounded">
            <thead className="bg-yellow-200 text-yellow-800">
              <tr>
                <th className="p-1 border text-left">Họ tên</th>
                <th className="p-1 border text-left">Email</th>
                <th className="p-1 border text-left">Nhóm quyền</th>
                <th className="p-1 border text-left">Trạng thái</th>
                <th className="p-1 border text-center w-[40px]">Sửa</th>
                <th className="p-1 border text-center w-[40px]">Xóa</th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((acc) => (
                <tr key={acc._id} className="hover:bg-yellow-50">
                  <td className="p-1 border">
                    {acc.fullname || acc.fullName || "(chưa đặt)"}
                  </td>
                  <td className="p-1 border">{acc.email}</td>
                  <td className="p-1 border">{findRoleName(acc)}</td>
                  <td className="p-1 border">
                    {acc.status === "active" ? "Hoạt động" : "Ngừng"}
                  </td>
                  <td className="p-1 border text-center">
                    <button
                      onClick={() => openEditAccount(acc)}
                      className="text-yellow-700 hover:text-yellow-900"
                    >
                      <FaEdit size={14} />
                    </button>
                  </td>
                  <td className="p-1 border text-center">
                    <button
                      onClick={() => deleteAccount(acc._id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <FaTrash size={14} />
                    </button>
                  </td>
                </tr>
              ))}
              {accounts.length === 0 && !loading && (
                <tr>
                  <td
                    colSpan={6}
                    className="p-2 border text-center text-gray-500"
                  >
                    Chưa có tài khoản nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Bảng nhóm quyền */}
        <div className="bg-white shadow rounded-lg p-3 border border-emerald-300 text-xs">
          <h3 className="text-base font-semibold mb-2 text-emerald-800">
            Danh sách nhóm quyền
          </h3>
          <table className="w-full border border-gray-300 rounded">
            <thead className="bg-emerald-200 text-emerald-800">
              <tr>
                <th className="p-1 border text-left">Tên nhóm</th>
                <th className="p-1 border text-left">Mô tả</th>
                <th className="p-1 border text-center w-[40px]">Sửa</th>
                <th className="p-1 border text-center w-[40px]">Xóa</th>
              </tr>
            </thead>
            <tbody>
              {roles.map((role) => (
                <tr key={role._id} className="hover:bg-emerald-50">
                  <td className="p-1 border">{role.name}</td>
                  <td className="p-1 border text-xs">
                    {role.description || "-"}
                  </td>
                  <td className="p-1 border text-center">
                    <button
                      onClick={() => openEditRole(role)}
                      className="text-emerald-700 hover:text-emerald-900"
                    >
                      <FaEdit size={14} />
                    </button>
                  </td>
                  <td className="p-1 border text-center">
                    <button
                      onClick={() => deleteRole(role._id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <FaTrash size={14} />
                    </button>
                  </td>
                </tr>
              ))}
              {roles.length === 0 && !loading && (
                <tr>
                  <td
                    colSpan={4}
                    className="p-2 border text-center text-gray-500"
                  >
                    Chưa có nhóm quyền nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal nhóm quyền */}
      {showRoleModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-20">
          <div className="bg-white p-4 rounded-lg shadow-lg w-full max-w-lg text-xs max-h-[90vh] overflow-auto">
            <h3 className="text-lg font-semibold mb-3 text-yellow-800 text-center">
              {editingRole ? "Chỉnh sửa nhóm quyền" : "Thêm nhóm quyền"}
            </h3>
            <form onSubmit={saveRole} className="space-y-3">
              <div>
                <label className="block mb-1 text-xs font-semibold">
                  Tên nhóm quyền
                </label>
                <input
                  type="text"
                  className="w-full border p-2 rounded"
                  value={roleForm.name}
                  onChange={(e) =>
                    setRoleForm({ ...roleForm, name: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block mb-1 text-xs font-semibold">
                  Mô tả
                </label>
                <textarea
                  className="w-full border p-2 rounded resize-none"
                  rows={2}
                  value={roleForm.description}
                  onChange={(e) =>
                    setRoleForm({ ...roleForm, description: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block mb-1 text-xs font-semibold">
                  Trạng thái
                </label>
                <select
                  className="w-full border p-2 rounded"
                  value={roleForm.status}
                  onChange={(e) =>
                    setRoleForm({ ...roleForm, status: e.target.value })
                  }
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <p className="block mb-1 text-xs font-semibold">
                  Quyền hạn (permissions)
                </p>
                <div className="space-y-2 max-h-64 overflow-auto border rounded p-2 bg-gray-50">
                  {PERMISSION_OPTIONS.map((group) => (
                    <div key={group.group}>
                      <p className="font-semibold text-[11px] text-gray-700 mb-1">
                        {group.group}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 ml-2">
                        {group.items.map((item) => (
                          <label
                            key={item.value}
                            className="flex items-center gap-1 text-[11px]"
                          >
                            <input
                              type="checkbox"
                              checked={roleForm.permission.includes(
                                item.value
                              )}
                              onChange={() => togglePermission(item.value)}
                            />
                            <span>{item.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRoleModal(false)}
                  className="px-3 py-1 rounded bg-gray-300 hover:bg-gray-400"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-3 py-1 rounded bg-yellow-700 text-white hover:bg-yellow-800"
                >
                  Lưu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal tài khoản */}
      {showAccountModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-20">
          <div className="bg-white p-4 rounded-lg shadow-lg w-full max-w-md text-xs">
            <h3 className="text-lg font-semibold mb-3 text-yellow-800 text-center">
              {editingAccount
                ? "Chỉnh sửa tài khoản"
                : "Thêm tài khoản mới"}
            </h3>
            <form onSubmit={saveAccount} className="space-y-2">
              <div>
                <label className="block mb-1 text-xs font-semibold">
                  Họ và tên
                </label>
                <input
                  type="text"
                  className="w-full border p-2 rounded"
                  value={accountForm.fullName}
                  onChange={(e) =>
                    setAccountForm({
                      ...accountForm,
                      fullName: e.target.value,
                    })
                  }
                />
              </div>

              <div>
                <label className="block mb-1 text-xs font-semibold">
                  Email (đăng nhập)
                </label>
                <input
                  type="email"
                  required
                  className="w-full border p-2 rounded"
                  value={accountForm.email}
                  onChange={(e) =>
                    setAccountForm({
                      ...accountForm,
                      email: e.target.value,
                    })
                  }
                />
              </div>

              <div>
                <label className="block mb-1 text-xs font-semibold">
                  Tên đăng nhập (username)
                </label>
                <input
                  type="text"
                  className="w-full border p-2 rounded"
                  value={accountForm.username}
                  onChange={(e) =>
                    setAccountForm({
                      ...accountForm,
                      username: e.target.value,
                    })
                  }
                />
              </div>

              <div>
                <label className="block mb-1 text-xs font-semibold">
                  Mật khẩu {editingAccount && "(bỏ trống nếu không đổi)"}
                </label>
                <input
                  type="password"
                  className="w-full border p-2 rounded"
                  value={accountForm.password}
                  onChange={(e) =>
                    setAccountForm({
                      ...accountForm,
                      password: e.target.value,
                    })
                  }
                />
              </div>

              <div>
                <label className="block mb-1 text-xs font-semibold">
                  Nhóm quyền
                </label>
                <select
                  className="w-full border p-2 rounded"
                  value={accountForm.roleId}
                  onChange={(e) =>
                    setAccountForm({
                      ...accountForm,
                      roleId: e.target.value,
                    })
                  }
                >
                  {roles.map((r) => (
                    <option key={r._id} value={r._id}>
                      {r.name}
                    </option>
                  ))}
                  {roles.length === 0 && (
                    <option value="">Chưa có nhóm quyền</option>
                  )}
                </select>
              </div>

              <div>
                <label className="block mb-1 text-xs font-semibold">
                  Trạng thái
                </label>
                <select
                  className="w-full border p-2 rounded"
                  value={accountForm.status}
                  onChange={(e) =>
                    setAccountForm({
                      ...accountForm,
                      status: e.target.value,
                    })
                  }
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
                  onClick={() => setShowAccountModal(false)}
                  className="px-3 py-1 rounded bg-gray-300 hover:bg-gray-400"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-3 py-1 rounded bg-yellow-700 text-white hover:bg-yellow-800"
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

import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminLayout from "./pages/AdminLayout";
import Account from "./pages/Account";
import NotFound from "./components/NotFound";
import AdminRoute from "./components/AdminRoute";

function App() {
  return (
    <Routes>
      {/* Mặc định chuyển về trang login */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/account" element={<Account />} />

      <Route
        path="/dashboard"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;

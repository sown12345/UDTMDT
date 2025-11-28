// src/App.jsx
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import About from "./pages/About";
import ScrollToTop from "./components/ScrollToTop";
import Order from "./pages/Order";
import Profile from "./pages/Profile";
import OrderDetail from "./pages/OrderDetail";
import Register from "./pages/Register";
import Login from "./pages/Login";
import RequireCustomerAuth from "./components/RequireCustomerAuth";

export default function App() {
  return (
    <Router>
      <ScrollToTop />
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            {/* Không cần login */}
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/about" element={<About />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />

            {/* Cần login */}
            <Route
              path="/cart"
              element={
                <RequireCustomerAuth>
                  <Cart />
                </RequireCustomerAuth>
              }
            />
            <Route
              path="/order"
              element={
                <RequireCustomerAuth>
                  <Order />
                </RequireCustomerAuth>
              }
            />
            <Route
              path="/order/:id"
              element={
                <RequireCustomerAuth>
                  <OrderDetail />
                </RequireCustomerAuth>
              }
            />
            <Route
              path="/profile"
              element={
                <RequireCustomerAuth>
                  <Profile />
                </RequireCustomerAuth>
              }
            />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

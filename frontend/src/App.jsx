
import { Routes, Route } from "react-router-dom";

import AnnouncementBar from "./components/navbar/AnnouncementBar";
import Navbar from "./components/navbar/Navbar";
import Footer from "./components/footer/Footer";

import Home from "./pages/Home";
import Shop from "./pages/shop/Shop";
import ProductDetails from "./pages/shop/ProductDetails";
import Cart from "./pages/shop/Cart";
import Categories from "./pages/Categories";
import About from "./pages/About";
import Checkout from "./pages/Checkout";
import Wishlist from "./pages/Wishlist";

import AdminOrders from "./pages/admin/AdminOrders";
import OrderDetails from "./pages/admin/OrderDetails";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminReviews from "./pages/admin/AdminReviews";
import AdminCustomers from "./pages/admin/AdminCustomers";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminStockHistory from "./pages/admin/AdminStockHistory";

import Register from "./pages/auth/Register";
import Login from "./pages/auth/Login";

import MyOrders from "./pages/account/MyOrders";
import MyOrderDetails from "./pages/account/MyOrderDetails";
import AccountDashboard from "./pages/account/AccountDashboard";
import ProfileSettings from "./pages/account/ProfileSettings";
import AdminNotifications from "./pages/admin/AdminNotifications";


function App() {
  return (
    <>
      <AnnouncementBar />

      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/shop" element={<Shop />} />
        <Route path="/shop/:category" element={<Shop />} />
        <Route path="/categories" element={<Categories />} />

        <Route path="/product/:id" element={<ProductDetails />} />

        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />

        <Route path="/about" element={<About />} />
        <Route path="/wishlist" element={<Wishlist />} />

        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/orders" element={<AdminOrders />} />
        <Route path="/admin/orders/:id" element={<OrderDetails />} />
        <Route path="/admin/customers" element={<AdminCustomers />} />
        <Route path="/admin/reviews" element={<AdminReviews />} />
        <Route path="/admin/products" element={<AdminProducts />} />
        <Route
          path="/admin/stock-history"
          element={<AdminStockHistory />}
        />

        <Route path="/account/orders" element={<MyOrders />} />
        <Route path="/account/orders/:id" element={<MyOrderDetails />} />
        <Route path="/account" element={<AccountDashboard />} />
        <Route path="/account/settings" element={<ProfileSettings />} />
        <Route
  path="/admin/notifications"
  element={<AdminNotifications />}
/>

        <Route
          path="*"
          element={
            <div className="container py-5">
              <h1>404 - Page Not Found</h1>
              <p>The page you are looking for does not exist.</p>
            </div>
          }
        />
      </Routes>

      <Footer />
    </>
  );
}

export default App;

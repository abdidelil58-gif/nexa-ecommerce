
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  FaCheckCircle,
  FaBoxOpen,
  FaShoppingBag,
  FaArrowRight
} from "react-icons/fa";

import { useCart } from "../context/CartContext";
import { createOrder } from "../services/orderService";
import { useAuth } from "../context/AuthContext";

import "./Checkout.css";

function Checkout() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { customer, isAuthenticated } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);

    const orderCustomer = {
      fullName: formData.get("fullName").trim(),
      email: formData.get("email").trim(),
      phone: formData.get("phone").trim(),
      address: formData.get("address").trim(),
      city: formData.get("city").trim()
    };

    const items = cartItems.map((item) => ({
      productId: String(item._id || item.id),
      name: item.name,
      price: Number(item.price),
      quantity: Number(item.quantity)
    }));

    try {
      const response = await createOrder({
        customer: orderCustomer,
        items
      });

      setSuccess(response.order);
      clearCart();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to place your order. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <main className="checkout-page">
        <div className="container checkout-login-required">
          <h2>Please log in to continue</h2>
          <p>You need an account to place your order.</p>
          <Link to="/login">Login</Link>
        </div>
      </main>
    );
  }

  if (success) {
    return (
      <main className="checkout-success-page">
        <div className="success-container">
          <div className="success-icon">
            <FaCheckCircle />
          </div>

          <span className="success-label">ORDER CONFIRMED</span>

          <h1>Thank You for Your Order!</h1>

          <p className="success-description">
            Your order has been placed successfully.
            We appreciate your shopping with Nexa.
          </p>

          <div className="success-card">
            <div className="success-card-header">
              <FaBoxOpen />
              <h2>Order Details</h2>
            </div>

            <div className="success-detail-row">
              <span>Order Number</span>
              <strong>{success._id}</strong>
            </div>

            <div className="success-detail-row">
              <span>Order Status</span>
              <span className="order-status">{success.status}</span>
            </div>

            <div className="success-detail-row total-row">
              <span>Order Total</span>
              <strong>
                ${Number(success.totalAmount).toFixed(2)}
              </strong>
            </div>
          </div>

          <div className="success-actions">
            <Link to="/account/orders" className="success-shop-btn">
              <FaBoxOpen />
              View My Orders
              <FaArrowRight />
            </Link>

            <Link to="/shop" className="success-shop-btn">
              <FaShoppingBag />
              Continue Shopping
            </Link>
          </div>

          <p className="success-footer">
            Thank you for choosing <strong>Nexa.</strong>
          </p>
        </div>
      </main>
    );
  }

  if (cartItems.length === 0) {
    return (
      <main className="checkout-page">
        <div className="container">
          <h2>Your cart is empty.</h2>
          <Link to="/shop">Continue Shopping</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <div className="container">
        <h1>Checkout</h1>

        <div className="checkout-layout">
          <form onSubmit={handleSubmit}>
            <h2>Billing Information</h2>

            <input
              type="text"
              name="fullName"
              placeholder="Full Name"
              defaultValue={customer?.fullName || ""}
              required
            />

            <input
              type="email"
              name="email"
              placeholder="Email Address"
              defaultValue={customer?.email || ""}
              readOnly
              required
            />

            <input
              type="tel"
              name="phone"
              placeholder="Phone Number"
              required
            />

            <input
              type="text"
              name="address"
              placeholder="Street Address"
              required
            />

            <input
              type="text"
              name="city"
              placeholder="City"
              required
            />

            {error && (
              <p className="error-message">{error}</p>
            )}

            <button type="submit" disabled={loading}>
              {loading ? "Placing Order..." : "Place Order"}
            </button>
          </form>

          <aside>
            <h2>Your Order</h2>

            {cartItems.map((item) => (
              <div
                className="checkout-product"
                key={item._id || item.id}
              >
                <div className="checkout-product-image">
                  <img src={item.image} alt={item.name} />
                </div>

                <div className="checkout-product-info">
                  <h3>{item.name}</h3>
                  <p>Quantity: {item.quantity}</p>
                  <strong>
                    ${(item.price * item.quantity).toFixed(2)}
                  </strong>
                </div>
              </div>
            ))}

            <div className="checkout-price-breakdown">
              <div className="price-row">
                <span>Subtotal</span>
                <strong>${cartTotal.toFixed(2)}</strong>
              </div>

              <div className="price-row">
                <span>Shipping</span>
                <strong>Free</strong>
              </div>

              <div className="price-row final-total">
                <span>Total</span>
                <strong>${cartTotal.toFixed(2)}</strong>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default Checkout;


import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  FaSearch,
  FaUser,
  FaHeart,
  FaShoppingBag,
  FaBell
} from "react-icons/fa";

import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { useAuth } from "../../context/AuthContext";

function Navbar() {
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { customer, token, isAuthenticated } = useAuth();

  const [unreadCount, setUnreadCount] = useState(0);

  const isAdmin =
    isAuthenticated && customer?.role === "admin";

  const accountPath = isAdmin
    ? "/admin"
    : isAuthenticated
      ? "/account"
      : "/login";

  useEffect(() => {
    if (!isAdmin || !token) {
      setUnreadCount(0);
      return;
    }

    const fetchNotifications = async () => {
      try {
        const response = await fetch(
          "https://nexa-ecommerce.onrender.com/api/notifications",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        if (!response.ok) return;

        const data = await response.json();
        setUnreadCount(data.unreadCount || 0);
      } catch (error) {
        console.error("Notification count error:", error);
      }
    };

    fetchNotifications();

    const interval = setInterval(fetchNotifications, 30000);

    return () => clearInterval(interval);
  }, [isAdmin, token]);

  return (
    <nav className="nexa-navbar">
      <div className="container navbar-container">

        <Link to="/" className="nexa-logo">
          Nexa <span>.</span>
        </Link>

        <div className="navbar-links">
          <Link to="/">Home</Link>
          <Link to="/shop">Shop</Link>
          <Link to="/categories">Categories</Link>
          <Link to="/about">About</Link>
        </div>

        <div className="navbar-search">
          <input
            type="text"
            placeholder="Search products..."
          />
          <button aria-label="Search">
            <FaSearch />
          </button>
        </div>

        <div className="navbar-actions">

          {isAdmin && (
            <Link
              to="/admin/notifications"
              className="navbar-notifications"
              aria-label={`Notifications, ${unreadCount} unread`}
              title="Admin Notifications"
            >
              <FaBell />
              {unreadCount > 0 && (
                <span className="notification-badge">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </Link>
          )}

          <Link
            to={accountPath}
            aria-label="Account"
            title="My Account"
          >
            <FaUser />
          </Link>

          <Link
            to="/wishlist"
            className="navbar-wishlist"
            aria-label={`Wishlist, ${wishlistCount} items`}
          >
            <FaHeart />
            <span className="wishlist-badge">
              {wishlistCount}
            </span>
          </Link>

          <Link
            to="/cart"
            className="navbar-cart"
            aria-label="Shopping cart"
          >
            <FaShoppingBag />
            <span className="cart-badge">
              {cartCount}
            </span>
          </Link>

        </div>
      </div>
    </nav>
  );
}

export default Navbar;

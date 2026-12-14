
import { Link } from "react-router-dom";
import {
  FaUserCircle,
  FaBoxOpen,
  FaHeart,
  FaUserEdit,
  FaArrowRight,
  FaCog,
  FaShoppingBag,
  FaShieldAlt,
  FaSignOutAlt
} from "react-icons/fa";

import { useAuth } from "../../context/AuthContext";
import "./AccountDashboard.css";

function AccountDashboard() {
  const { customer, logout } = useAuth();

  const isAdmin = customer?.role === "admin";

  const cards = [
    {
      icon: <FaBoxOpen />,
      title: "My Orders",
      description: "View your purchases and check order status.",
      link: "/account/orders",
      action: "View Orders"
    },
    {
      icon: <FaHeart />,
      title: "My Wishlist",
      description: "Find all your favorite saved products.",
      link: "/wishlist",
      action: "View Wishlist"
    },
    {
      icon: <FaUserEdit />,
      title: "My Profile",
      description: "Manage your personal account information.",
      link: "/account/settings",
      action: "Edit Profile"
    },
    {
      icon: <FaCog />,
      title: "Account Settings",
      description: "Update your email, phone number and password.",
      link: "/account/settings",
      action: "Manage Settings"
    }
  ];

  return (
    <main className="account-dashboard">

      <section className="account-welcome">
        <div className="account-welcome-content">
          <span className="account-eyebrow">NEXA CUSTOMER CENTER</span>

          <h1>
            Welcome, {customer?.fullName || "Customer"}!
          </h1>

          <p>
            Manage your account, explore your orders and enjoy shopping
            with Nexa.
          </p>

          <Link to="/shop" className="account-shop-button">
            <FaShoppingBag />
            Continue Shopping
          </Link>
        </div>

        <div className="account-welcome-icon">
          <FaUserCircle />
        </div>
      </section>

      <section className="account-profile-summary">
        <div className="account-summary-avatar">
          {customer?.fullName?.charAt(0)?.toUpperCase() || "U"}
        </div>

        <div className="account-summary-info">
          <h2>{customer?.fullName || "Customer"}</h2>
          <p>{customer?.email || "No email available"}</p>
        </div>

        <span className={`account-role ${isAdmin ? "admin" : ""}`}>
          <FaShieldAlt />
          {isAdmin ? "Administrator" : "Customer"}
        </span>
      </section>

      <div className="account-section-heading">
        <div>
          <h2>Your Account</h2>
          <p>Everything you need to manage your Nexa account.</p>
        </div>
      </div>

      <section className="account-stats">
        {cards.map((card) => (
          <article className="account-stat-card" key={card.title}>
            <div className="account-card-icon">
              {card.icon}
            </div>

            <h3>{card.title}</h3>

            <p>{card.description}</p>

            <Link to={card.link}>
              {card.action}
              <FaArrowRight />
            </Link>
          </article>
        ))}
      </section>

      <section className="account-quick-links">
        <div>
          <h2>Quick Actions</h2>
          <p>Access your important account activities.</p>
        </div>

        <div className="account-action-buttons">
          <Link to="/shop">
            <FaShoppingBag />
            Shop Now
          </Link>

          <Link to="/account/orders">
            <FaBoxOpen />
            Track Orders
          </Link>

          <button onClick={logout}>
            <FaSignOutAlt />
            Logout
          </button>
        </div>
      </section>

    </main>
  );
}

export default AccountDashboard;

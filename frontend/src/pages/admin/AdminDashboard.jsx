
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  FaShoppingBag,
  FaMoneyBillWave,
  FaClock,
  FaCheckCircle,
  FaTruck,
  FaBox,
  FaArrowRight,
  FaSync,
  FaUsers,
  FaStar,
  FaExclamationTriangle,
  FaTimesCircle,
  FaHistory,
  FaBell
} from "react-icons/fa";

import { useAuth } from "../../context/AuthContext";
import "./AdminDashboard.css";

const API_URL = "https://nexa-ecommerce.onrender.com/api";

function getLocalDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function AdminDashboard() {
  const { token } = useAuth();

  const [orders, setOrders] = useState([]);
  const [productCount, setProductCount] = useState(0);
  const [customerCount, setCustomerCount] = useState(0);
  const [inventoryAlerts, setInventoryAlerts] = useState([]);
  const [outOfStockCount, setOutOfStockCount] = useState(0);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    if (!token) {
      setError("Please log in to access administrator data.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const headers = {
        Authorization: `Bearer ${token}`
      };

      const [
        ordersResponse,
        productsResponse,
        customersResponse,
        inventoryResponse
      ] = await Promise.all([
        fetch(`${API_URL}/orders`, { headers }),
        fetch(`${API_URL}/products`),
        fetch(`${API_URL}/customers`, { headers }),
        fetch(`${API_URL}/products/inventory/alerts`, { headers })
      ]);

      const [
        ordersData,
        productsData,
        customersData,
        inventoryData
      ] = await Promise.all([
        ordersResponse.json(),
        productsResponse.json(),
        customersResponse.json(),
        inventoryResponse.json()
      ]);

      if (!ordersResponse.ok) {
        throw new Error(ordersData.message || "Failed to load orders");
      }

      if (!productsResponse.ok) {
        throw new Error(productsData.message || "Failed to load products");
      }

      if (!customersResponse.ok) {
        throw new Error(customersData.message || "Failed to load customers");
      }

      if (!inventoryResponse.ok) {
        throw new Error(
          inventoryData.message || "Failed to load inventory alerts"
        );
      }

      setOrders(ordersData.orders || []);

      setProductCount(
        Number(productsData.count ?? productsData.products?.length ?? 0)
      );

      const registeredCustomers = (
        customersData.customers || []
      ).filter(customer => customer.role === "customer");

      setCustomerCount(registeredCustomers.length);

      setInventoryAlerts(inventoryData.products || []);
      setOutOfStockCount(inventoryData.outOfStockCount || 0);
      setLowStockCount(inventoryData.lowStockCount || 0);
    } catch (err) {
      setError(err.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const fetchUnreadNotifications = async () => {
    if (!token) {
      setUnreadNotifications(0);
      return;
    }

    try {
      const response = await fetch(`${API_URL}/notifications`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!response.ok) return;

      const data = await response.json();

      setUnreadNotifications(data.unreadCount || 0);
    } catch (error) {
      console.error("Failed to fetch notification count:", error);
    }
  };

  const refreshAllData = () => {
    fetchDashboardData();
    fetchUnreadNotifications();
  };

  useEffect(() => {
    fetchDashboardData();
    fetchUnreadNotifications();

    const interval = setInterval(() => {
      fetchUnreadNotifications();
    }, 30000);

    return () => clearInterval(interval);
  }, [token]);

  const totalOrders = orders.length;

  const pendingOrders = orders.filter(
    order => order.status === "pending"
  ).length;

  const processingOrders = orders.filter(
    order => order.status === "processing"
  ).length;

  const shippedOrders = orders.filter(
    order => order.status === "shipped"
  ).length;

  const deliveredOrders = orders.filter(
    order => order.status === "delivered"
  ).length;

  const totalRevenue = orders
    .filter(order => order.status !== "cancelled")
    .reduce(
      (total, order) => total + Number(order.totalAmount || 0),
      0
    );

  const recentOrders = [...orders]
    .sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    )
    .slice(0, 5);

  const salesData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();

    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));

    const dateKey = getLocalDateKey(date);

    const revenue = orders
      .filter(order => {
        if (order.status === "cancelled") return false;

        const orderDate = new Date(order.createdAt);

        return (
          !Number.isNaN(orderDate.getTime()) &&
          getLocalDateKey(orderDate) === dateKey
        );
      })
      .reduce(
        (total, order) => total + Number(order.totalAmount || 0),
        0
      );

    return {
      date: dateKey,
      label: date.toLocaleDateString("en-US", {
        weekday: "short"
      }),
      revenue
    };
  });

  const maxRevenue = Math.max(
    ...salesData.map(item => item.revenue),
    0
  );

  const chartPoints = salesData.map((item, index) => {
    const x = 50 + index * 100;

    const y = maxRevenue > 0
      ? 200 - (item.revenue / maxRevenue) * 150
      : 200;

    return {
      ...item,
      x,
      y
    };
  });

  const statistics = [
    {
      title: "Total Orders",
      value: totalOrders,
      icon: <FaShoppingBag />,
      color: "purple"
    },
    {
      title: "Order Revenue",
      value: `$${totalRevenue.toFixed(2)}`,
      icon: <FaMoneyBillWave />,
      color: "green"
    },
    {
      title: "Pending Orders",
      value: pendingOrders,
      icon: <FaClock />,
      color: "orange"
    },
    {
      title: "Delivered Orders",
      value: deliveredOrders,
      icon: <FaCheckCircle />,
      color: "blue"
    },
    {
      title: "Active Products",
      value: productCount,
      icon: <FaBox />,
      color: "gold"
    },
    {
      title: "Total Customers",
      value: customerCount,
      icon: <FaUsers />,
      color: "teal"
    },
    {
      title: "Low Stock Products",
      value: lowStockCount,
      icon: <FaExclamationTriangle />,
      color: "orange"
    },
    {
      title: "Out of Stock",
      value: outOfStockCount,
      icon: <FaTimesCircle />,
      color: "red"
    }
  ];

  return (
    <main className="admin-dashboard-page">
      <div className="admin-dashboard-container">

        <div className="admin-dashboard-header">
          <div>
            <span className="admin-dashboard-eyebrow">
              NEXA ADMINISTRATION
            </span>

            <h1>Dashboard Overview</h1>

            <p>
              Monitor your store performance and customer orders.
            </p>
          </div>

          <button
            className="admin-dashboard-refresh"
            onClick={refreshAllData}
            disabled={loading}
          >
            <FaSync />
            {loading ? "Loading..." : "Refresh Data"}
          </button>
        </div>

        {error && (
          <div className="admin-dashboard-error">
            {error}

            <button onClick={refreshAllData}>
              Try Again
            </button>
          </div>
        )}

        <section className="admin-dashboard-stats">
          {statistics.map(stat => (
            <div
              className="admin-dashboard-stat-card"
              key={stat.title}
            >
              <div className={`admin-dashboard-stat-icon ${stat.color}`}>
                {stat.icon}
              </div>

              <div className="admin-dashboard-stat-info">
                <span>{stat.title}</span>
                <h2>{loading ? "..." : stat.value}</h2>
              </div>
            </div>
          ))}
        </section>

        <section className="admin-dashboard-section">
          <div className="admin-dashboard-section-heading">
            <div>
              <h2>Sales Performance</h2>
              <p>Order revenue over the last 7 days</p>
            </div>

            <div className="sales-chart-legend">
              <span></span>
              Revenue
            </div>
          </div>

          {loading ? (
            <div className="admin-dashboard-empty">
              Loading sales data...
            </div>
          ) : (
            <div className="sales-chart-container">
              <div className="sales-chart-summary">
                <span>Revenue in the last 7 days</span>

                <strong>
                  $
                  {salesData.reduce(
                    (total, item) => total + item.revenue,
                    0
                  ).toFixed(2)}
                </strong>
              </div>

              <div className="sales-chart-scroll">
                <svg
                  className="sales-chart"
                  viewBox="0 0 700 260"
                  role="img"
                  aria-label="Daily order revenue over the last seven days"
                >
                  {[50, 100, 150, 200].map(y => (
                    <line
                      key={y}
                      x1="40"
                      y1={y}
                      x2="660"
                      y2={y}
                      className="sales-chart-grid-line"
                    />
                  ))}

                  <polyline
                    points={chartPoints.map(
                      point => `${point.x},${point.y}`
                    ).join(" ")}
                    className="sales-chart-line"
                  />

                  {chartPoints.map(point => (
                    <g key={point.date}>
                      <circle
                        cx={point.x}
                        cy={point.y}
                        r="5"
                        className="sales-chart-point"
                      >
                        <title>
                          {point.date}: ${point.revenue.toFixed(2)}
                        </title>
                      </circle>

                      <text
                        x={point.x}
                        y="235"
                        textAnchor="middle"
                        className="sales-chart-label"
                      >
                        {point.label}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            </div>
          )}
        </section>

        <section className="admin-dashboard-section inventory-alert-section">
          <div className="admin-dashboard-section-heading">
            <div>
              <h2>
                <FaExclamationTriangle />
                Inventory Alerts
              </h2>

              <p>
                Products that need stock attention (5 or fewer items).
              </p>
            </div>

            <div className="inventory-alert-actions">
              <Link
                to="/admin/stock-history"
                className="admin-dashboard-view-all"
              >
                Stock History <FaHistory />
              </Link>

              <Link
                to="/admin/products"
                className="admin-dashboard-view-all"
              >
                Manage Products <FaArrowRight />
              </Link>
            </div>
          </div>

          <div className="inventory-alert-summary">
            <div className="inventory-alert-summary-card low">
              <FaExclamationTriangle />

              <div>
                <span>Low Stock</span>
                <strong>{loading ? "..." : lowStockCount}</strong>
              </div>
            </div>

            <div className="inventory-alert-summary-card empty">
              <FaTimesCircle />

              <div>
                <span>Out of Stock</span>
                <strong>{loading ? "..." : outOfStockCount}</strong>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="admin-dashboard-empty">
              Loading inventory alerts...
            </div>
          ) : inventoryAlerts.length === 0 ? (
            <div className="inventory-all-good">
              <FaCheckCircle />

              <div>
                <strong>All products are sufficiently stocked!</strong>
                <p>No inventory alerts at the moment.</p>
              </div>
            </div>
          ) : (
            <div className="inventory-alert-list">
              {inventoryAlerts.map(product => (
                <div
                  className={`inventory-alert-item ${
                    product.stock === 0 ? "out-of-stock" : "low-stock"
                  }`}
                  key={product._id}
                >
                  <div className="inventory-alert-product">
                    <div className="inventory-alert-image">
                      <img
                        src={product.image}
                        alt={product.name}
                        onError={event => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    </div>

                    <div>
                      <strong>{product.name}</strong>
                      <span>{product.category}</span>
                    </div>
                  </div>

                  <div className="inventory-alert-stock">
                    <span>Available Stock</span>
                    <strong>{product.stock}</strong>
                  </div>

                  <span
                    className={`inventory-alert-badge ${
                      product.stock === 0 ? "danger" : "warning"
                    }`}
                  >
                    {product.stock === 0 ? "Out of Stock" : "Low Stock"}
                  </span>

                  <Link
                    to="/admin/products"
                    className="inventory-alert-action"
                  >
                    Manage <FaArrowRight />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="admin-dashboard-section">
          <div className="admin-dashboard-section-heading">
            <div>
              <h2>Order Status Overview</h2>
              <p>Current order distribution</p>
            </div>
          </div>

          <div className="admin-status-overview">
            <div className="admin-status-item">
              <FaClock />

              <div>
                <span>Pending</span>
                <strong>{loading ? "..." : pendingOrders}</strong>
              </div>
            </div>

            <div className="admin-status-item">
              <FaBox />

              <div>
                <span>Processing</span>
                <strong>{loading ? "..." : processingOrders}</strong>
              </div>
            </div>

            <div className="admin-status-item">
              <FaTruck />

              <div>
                <span>Shipped</span>
                <strong>{loading ? "..." : shippedOrders}</strong>
              </div>
            </div>

            <div className="admin-status-item">
              <FaCheckCircle />

              <div>
                <span>Delivered</span>
                <strong>{loading ? "..." : deliveredOrders}</strong>
              </div>
            </div>
          </div>
        </section>

        <section className="admin-dashboard-section">
          <div className="admin-dashboard-section-heading">
            <div>
              <h2>Recent Orders</h2>
              <p>Latest customer purchases</p>
            </div>

            <Link
              to="/admin/orders"
              className="admin-dashboard-view-all"
            >
              View All <FaArrowRight />
            </Link>
          </div>

          {loading ? (
            <div className="admin-dashboard-empty">
              Loading recent orders...
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="admin-dashboard-empty">
              No orders available yet.
            </div>
          ) : (
            <div className="admin-dashboard-table-wrapper">
              <table className="admin-dashboard-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {recentOrders.map(order => (
                    <tr key={order._id}>
                      <td className="dashboard-order-id">
                        #{order._id.slice(-8).toUpperCase()}
                      </td>

                      <td>
                        <strong>
                          {order.customer?.fullName || "Customer"}
                        </strong>
                      </td>

                      <td>
                        ${Number(order.totalAmount || 0).toFixed(2)}
                      </td>

                      <td>
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>

                      <td>
                        <span className={`dashboard-status status-${order.status}`}>
                          {order.status}
                        </span>
                      </td>

                      <td>
                        <Link
                          to={`/admin/orders/${order._id}`}
                          className="dashboard-details-link"
                        >
                          Details
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="admin-dashboard-section admin-dashboard-shortcuts">
          <div className="admin-dashboard-section-heading">
            <div>
              <h2>Quick Management</h2>
              <p>Manage important areas of your store.</p>
            </div>
          </div>

          <div className="admin-shortcut-grid">
            <Link to="/admin/products">
              <FaBox />
              <span>Manage Products</span>
              <FaArrowRight />
            </Link>

            <Link to="/admin/orders">
              <FaShoppingBag />
              <span>Manage Orders</span>
              <FaArrowRight />
            </Link>

            <Link to="/admin/customers">
              <FaUsers />
              <span>Manage Customers</span>
              <FaArrowRight />
            </Link>

            <Link to="/admin/reviews">
              <FaStar />
              <span>Manage Reviews</span>
              <FaArrowRight />
            </Link>

            <Link to="/admin/stock-history">
              <FaHistory />
              <span>Stock History</span>
              <FaArrowRight />
            </Link>

            <Link
              to="/admin/notifications"
              className="notification-shortcut"
            >
              <FaBell />

              <span>
                Notifications

                {unreadNotifications > 0 && (
                  <small className="notification-shortcut-count">
                    {unreadNotifications} unread
                  </small>
                )}
              </span>

              <FaArrowRight />
            </Link>
          </div>
        </section>

      </div>
    </main>
  );
}

export default AdminDashboard;


import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  FaShoppingBag,
  FaSearch,
  FaSync,
  FaBox,
  FaTruck,
  FaCheckCircle,
  FaClock,
  FaEye,
  FaTrash,
  FaFileCsv
} from "react-icons/fa";

import "./AdminOrders.css";

const API_URL = "https://nexa-ecommerce.onrender.com/api/orders";

const getAuthHeaders = (includeContentType = false) => ({
  ...(includeContentType && {
    "Content-Type": "application/json"
  }),
  Authorization: `Bearer ${localStorage.getItem("nexa-token") || ""}`
});

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        headers: getAuthHeaders()
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load orders");
      }

      setOrders(data.orders || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (orderId, status) => {
    try {
      setUpdatingId(orderId);

      const response = await fetch(
        `${API_URL}/${orderId}/status`,
        {
          method: "PATCH",
          headers: getAuthHeaders(true),
          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Status update failed");
      }

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId ? data.order : order
        )
      );
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const deleteOrder = async (orderId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this order? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setDeletingId(orderId);

      const response = await fetch(`${API_URL}/${orderId}`, {
        method: "DELETE",
        headers: getAuthHeaders()
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete order");
      }

      setOrders((previousOrders) =>
        previousOrders.filter((order) => order._id !== orderId)
      );

      alert("Order deleted successfully!");
    } catch (err) {
      alert(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      order.customer?.fullName?.toLowerCase().includes(searchText) ||
      order.customer?.email?.toLowerCase().includes(searchText) ||
      order._id?.toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "all" || order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const totalOrders = orders.length;

  const pendingOrders = orders.filter(
    (order) => order.status === "pending"
  ).length;

  const shippedOrders = orders.filter(
    (order) => order.status === "shipped"
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.status === "delivered"
  ).length;

  const exportOrders = () => {
    if (filteredOrders.length === 0) {
      alert("No orders available to export.");
      return;
    }

    const headers = [
      "Order ID",
      "Customer",
      "Email",
      "Phone",
      "Address",
      "City",
      "Products",
      "Total Amount",
      "Status",
      "Order Date"
    ];

    const escapeCSV = (value) => {
      let text = String(value ?? "");

      if (/^[=+\-@]/.test(text)) {
        text = "'" + text;
      }

      return `"${text.replace(/"/g, '""')}"`;
    };

    const rows = filteredOrders.map((order) => [
      order._id,
      order.customer?.fullName,
      order.customer?.email,
      order.customer?.phone,
      order.customer?.address,
      order.customer?.city,
      order.items?.map(
        (item) => `${item.name} x${item.quantity}`
      ).join(", "),
      order.totalAmount,
      order.status,
      new Date(order.createdAt).toLocaleDateString()
    ]);

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(","))
    ].join("\n");

    const blob = new Blob(
      ["\uFEFF" + csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "nexa-orders.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  return (
    <main className="admin-orders-page">
      <div className="admin-orders-container">

        <div className="admin-orders-heading">
          <div>
            <span className="admin-eyebrow">
              NEXA ADMINISTRATION
            </span>

            <h1>Order Management</h1>
            <p>Manage and monitor customer orders.</p>
          </div>

          <div className="admin-header-actions">
            <button
              className="admin-export-btn"
              onClick={exportOrders}
              disabled={loading || filteredOrders.length === 0}
            >
              <FaFileCsv />
              Export CSV
            </button>

            <button
              className="admin-refresh-btn"
              onClick={fetchOrders}
              disabled={loading}
            >
              <FaSync />
              Refresh
            </button>
          </div>
        </div>

        <div className="admin-order-stats">
          <div className="admin-stat-card">
            <FaShoppingBag />
            <div>
              <span>Total Orders</span>
              <h2>{totalOrders}</h2>
            </div>
          </div>

          <div className="admin-stat-card">
            <FaClock />
            <div>
              <span>Pending</span>
              <h2>{pendingOrders}</h2>
            </div>
          </div>

          <div className="admin-stat-card">
            <FaTruck />
            <div>
              <span>Shipped</span>
              <h2>{shippedOrders}</h2>
            </div>
          </div>

          <div className="admin-stat-card">
            <FaCheckCircle />
            <div>
              <span>Delivered</span>
              <h2>{deliveredOrders}</h2>
            </div>
          </div>
        </div>

        <section className="admin-orders-table-section">
          <div className="admin-table-heading">
            <div>
              <h2>All Orders</h2>
              <p>{filteredOrders.length} orders found</p>
            </div>

            <div className="admin-search-box">
              <FaSearch />
              <input
                type="text"
                placeholder="Search customer or order ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="admin-filter-box">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Orders</option>
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="admin-orders-message">
              Loading orders...
            </div>
          ) : error ? (
            <div className="admin-orders-error">
              {error}
              <button onClick={fetchOrders}>
                Try Again
              </button>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="admin-orders-message">
              <FaBox />
              <h3>No orders found</h3>
              <p>Customer orders will appear here.</p>
            </div>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-orders-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order._id}>
                      <td className="admin-order-id">
                        #{order._id.slice(-8).toUpperCase()}
                      </td>

                      <td>
                        <strong>{order.customer?.fullName}</strong>
                        <small>{order.customer?.email}</small>
                      </td>

                      <td>{order.items?.length || 0} products</td>

                      <td className="admin-order-total">
                        ${Number(order.totalAmount).toFixed(2)}
                      </td>

                      <td>
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>

                      <td>
                        <select
                          className={`admin-status-select status-${order.status}`}
                          value={order.status}
                          disabled={
                            updatingId === order._id ||
                            deletingId === order._id
                          }
                          onChange={(e) =>
                            updateStatus(order._id, e.target.value)
                          }
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>

                        {updatingId === order._id && (
                          <small>Updating...</small>
                        )}
                      </td>

                      <td>
                        <div className="admin-order-actions">
                          <Link
                            to={`/admin/orders/${order._id}`}
                            className="admin-view-details-btn"
                          >
                            <FaEye />
                            View Details
                          </Link>

                          <button
                            className="admin-delete-btn"
                            onClick={() => deleteOrder(order._id)}
                            disabled={
                              deletingId === order._id ||
                              updatingId === order._id
                            }
                          >
                            <FaTrash />
                            {deletingId === order._id
                              ? "Deleting..."
                              : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default AdminOrders;

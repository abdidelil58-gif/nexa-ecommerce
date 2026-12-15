
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./AdminStockHistory.css";

const API_URL = "https://nexa-ecommerce.onrender.com/api/products/inventory/history";

function AdminStockHistory() {
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("all");

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("nexa-token");

      const response = await fetch(API_URL, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load stock history.");
      }

      setMovements(data.movements || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const filteredMovements = useMemo(() => {
    return movements.filter((movement) => {
      const term = search.toLowerCase();

      const matchesSearch =
        movement.productName?.toLowerCase().includes(term) ||
        movement.adminName?.toLowerCase().includes(term);

      const matchesAction =
        actionFilter === "all" || movement.action === actionFilter;

      return matchesSearch && matchesAction;
    });
  }, [movements, search, actionFilter]);

  const totalAdded = movements
    .filter((item) => item.action === "added")
    .reduce((total, item) => total + item.quantity, 0);

  const totalRemoved = movements
    .filter((item) => item.action === "removed")
    .reduce((total, item) => total + item.quantity, 0);

  const formatDate = (date) => new Date(date).toLocaleString();

  const exportCSV = () => {
    if (filteredMovements.length === 0) return;

    const headers = [
      "Product",
      "Product ID",
      "Action",
      "Quantity",
      "Previous Stock",
      "New Stock",
      "Admin",
      "Date & Time"
    ];

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const rows = filteredMovements.map((movement) => [
      movement.productName,
      movement.productId,
      movement.action,
      movement.quantity,
      movement.previousStock,
      movement.newStock,
      movement.adminName,
      formatDate(movement.createdAt)
    ]);

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(","))
    ].join("\r\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "nexa-stock-history.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="stock-history-page">
      <div className="stock-history-container">
        <div className="stock-history-header">
          <div>
            <span className="stock-history-label">INVENTORY MANAGEMENT</span>
            <h1>Stock Movement History</h1>
            <p>Track every stock addition and removal in your store.</p>
          </div>

          <div className="stock-history-header-actions">
            <button
              className="stock-history-refresh"
              onClick={fetchHistory}
              disabled={loading}
            >
              Refresh History
            </button>

            <button
              className="stock-history-refresh"
              onClick={exportCSV}
              disabled={loading || filteredMovements.length === 0}
            >
              Export CSV
            </button>

            <Link to="/admin/products" className="stock-history-back">
              Manage Products
            </Link>
          </div>
        </div>

        <div className="stock-history-stats">
          <div className="stock-history-stat">
            <span>Total Movements</span>
            <strong>{movements.length}</strong>
          </div>

          <div className="stock-history-stat">
            <span>Units Added</span>
            <strong className="stock-added-text">{totalAdded}</strong>
          </div>

          <div className="stock-history-stat">
            <span>Units Removed</span>
            <strong className="stock-removed-text">{totalRemoved}</strong>
          </div>
        </div>

        <div className="stock-history-content">
          <div className="stock-history-toolbar">
            <div>
              <h2>Movement Records</h2>
              <p>Showing {filteredMovements.length} records</p>
            </div>

            <div className="stock-history-filters">
              <input
                type="text"
                placeholder="Search product or admin..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />

              <select
                value={actionFilter}
                onChange={(event) => setActionFilter(event.target.value)}
              >
                <option value="all">All Movements</option>
                <option value="added">Stock Added</option>
                <option value="removed">Stock Removed</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="stock-history-message">
              Loading stock history...
            </div>
          ) : error ? (
            <div className="stock-history-error">
              {error}
              <button onClick={fetchHistory}>Try Again</button>
            </div>
          ) : filteredMovements.length === 0 ? (
            <div className="stock-history-message">
              No stock movement records found.
            </div>
          ) : (
            <div className="stock-history-table-wrapper">
              <table className="stock-history-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Action</th>
                    <th>Quantity</th>
                    <th>Previous Stock</th>
                    <th>New Stock</th>
                    <th>Admin</th>
                    <th>Date & Time</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredMovements.map((movement) => (
                    <tr key={movement._id}>
                      <td>
                        <strong>{movement.productName}</strong>
                        <small>Product ID: {movement.productId}</small>
                      </td>

                      <td>
                        <span className={`stock-movement-badge ${movement.action}`}>
                          {movement.action === "added" ? "Added" : "Removed"}
                        </span>
                      </td>

                      <td className="stock-quantity">
                        {movement.action === "added" ? "+" : "-"}
                        {movement.quantity}
                      </td>

                      <td>{movement.previousStock}</td>
                      <td>{movement.newStock}</td>
                      <td>{movement.adminName}</td>
                      <td>{formatDate(movement.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminStockHistory;

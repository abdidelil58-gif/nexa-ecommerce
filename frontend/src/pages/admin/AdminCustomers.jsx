
import { useEffect, useState } from "react";
import {
  FaSearch,
  FaUsers,
  FaEye,
  FaArrowLeft,
  FaToggleOn,
  FaToggleOff
} from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import "./AdminCustomers.css";

const API_URL = "https://nexa-ecommerce.onrender.com/api/customers";

function AdminCustomers() {
  const { token } = useAuth();

  const [customers, setCustomers] = useState([]);
  const [statistics, setStatistics] = useState({
    totalCustomers: 0,
    activeCustomers: 0,
    inactiveCustomers: 0
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    fullName: "",
    phone: ""
  });

  const [orders, setOrders] = useState([]);
  const [totalOrderValue, setTotalOrderValue] = useState(0);

  const [orderStatusSummary, setOrderStatusSummary] = useState({
    pending: 0,
    processing: 0,
    shipped: 0,
    delivered: 0,
    cancelled: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}?search=${encodeURIComponent(search)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch customers");
      }

      setCustomers(data.customers || []);

      setStatistics(
        data.statistics || {
          totalCustomers: 0,
          activeCustomers: 0,
          inactiveCustomers: 0
        }
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomerDetails = async (id) => {
    try {
      setError("");
      setLoading(true);

      const response = await fetch(`${API_URL}/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch customer details");
      }

      setSelectedCustomer(data.customer);
      setOrders(data.orders || []);
      setTotalOrderValue(data.totalOrderValue || 0);

      setOrderStatusSummary(
        data.orderStatusSummary || {
          pending: 0,
          processing: 0,
          shipped: 0,
          delivered: 0,
          cancelled: 0
        }
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCustomer = async () => {
    try {
      setError("");

      const response = await fetch(
        `${API_URL}/${selectedCustomer._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(editForm)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update customer");
      }

      setSelectedCustomer(data.customer);
      setEditing(false);

      setCustomers((previous) =>
        previous.map((customer) =>
          customer._id === data.customer._id
            ? { ...customer, ...data.customer }
            : customer
        )
      );

      alert(data.message);
    } catch (err) {
      setError(err.message);
    }
  };

  const updateCustomerStatus = async (customer) => {
    const newStatus = customer.isActive === false;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        newStatus ? "activate" : "deactivate"
      } ${customer.fullName}?`
    );

    if (!confirmed) return;

    try {
      setError("");

      const response = await fetch(
        `${API_URL}/${customer._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            isActive: newStatus
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update customer status");
      }

      setCustomers((previous) =>
        previous.map((item) =>
          item._id === customer._id
            ? { ...item, isActive: data.customer.isActive }
            : item
        )
      );

      if (selectedCustomer?._id === customer._id) {
        setSelectedCustomer((previous) => ({
          ...previous,
          isActive: data.customer.isActive
        }));
      }

      alert(data.message);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    if (token) {
      fetchCustomers();
    }
  }, [search, token]);

  const filteredCustomers = customers.filter((customer) => {
    if (statusFilter === "active") {
      return customer.isActive !== false;
    }

    if (statusFilter === "inactive") {
      return customer.isActive === false;
    }

    return true;
  });

  const formatDate = (date) =>
    new Date(date).toLocaleDateString();

  if (selectedCustomer) {
    return (
      <div className="admin-customers">
        <button
          className="customers-back"
          onClick={() => {
            setSelectedCustomer(null);
            setOrders([]);
            setTotalOrderValue(0);
            setOrderStatusSummary({
              pending: 0,
              processing: 0,
              shipped: 0,
              delivered: 0,
              cancelled: 0
            });
            setEditing(false);
            setError("");
          }}
        >
          <FaArrowLeft /> Back to Customers
        </button>

        <h2>Customer Details</h2>

        {error && <div className="customers-error">{error}</div>}

        {loading ? (
          <p>Loading customer details...</p>
        ) : (
          <>
            <div className="customer-order-statistics">
              <div className="customer-order-stat-card">
                <h3>Total Orders</h3>
                <p>{orders.length}</p>
              </div>

              <div className="customer-order-stat-card">
                <h3>Total Order Value</h3>
                <p>{Number(totalOrderValue).toLocaleString()} Birr</p>
              </div>

              <div className="customer-order-stat-card">
                <h3>Pending</h3>
                <p>{orderStatusSummary.pending}</p>
              </div>

              <div className="customer-order-stat-card">
                <h3>Processing</h3>
                <p>{orderStatusSummary.processing}</p>
              </div>

              <div className="customer-order-stat-card">
                <h3>Shipped</h3>
                <p>{orderStatusSummary.shipped}</p>
              </div>

              <div className="customer-order-stat-card">
                <h3>Delivered</h3>
                <p>{orderStatusSummary.delivered}</p>
              </div>

              <div className="customer-order-stat-card">
                <h3>Cancelled</h3>
                <p>{orderStatusSummary.cancelled}</p>
              </div>
            </div>

            <div className="customer-detail-card">
              {editing && (
                <div className="customer-edit-form">
                  <h3>Edit Customer Information</h3>

                  <label>Full Name</label>
                  <input
                    type="text"
                    value={editForm.fullName}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        fullName: e.target.value
                      })
                    }
                  />

                  <label>Phone Number</label>
                  <input
                    type="text"
                    value={editForm.phone}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        phone: e.target.value
                      })
                    }
                  />

                  <div className="customer-edit-actions">
                    <button
                      className="customer-view-button"
                      onClick={handleUpdateCustomer}
                    >
                      Save Changes
                    </button>

                    <button
                      className="customers-back"
                      onClick={() => setEditing(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <h3>{selectedCustomer.fullName}</h3>

              <button
                className="customer-view-button"
                onClick={() => {
                  setEditForm({
                    fullName: selectedCustomer.fullName,
                    phone: selectedCustomer.phone || ""
                  });
                  setEditing(true);
                }}
              >
                Edit Customer
              </button>

              <p>Email: {selectedCustomer.email}</p>
              <p>Phone: {selectedCustomer.phone || "Not provided"}</p>
              <p>Registered: {formatDate(selectedCustomer.createdAt)}</p>

              <p>
                Account Status:{" "}
                {selectedCustomer.isActive === false ? "Inactive" : "Active"}
              </p>

              <p>Total Orders: {orders.length}</p>

              <button
                className="customer-view-button"
                onClick={() => updateCustomerStatus(selectedCustomer)}
              >
                {selectedCustomer.isActive === false ? (
                  <>
                    <FaToggleOff /> Activate Account
                  </>
                ) : (
                  <>
                    <FaToggleOn /> Deactivate Account
                  </>
                )}
              </button>
            </div>

            <h3>Order History</h3>

            {orders.length === 0 ? (
              <p>No orders found for this customer.</p>
            ) : (
              <div className="customers-table-wrapper">
                <table className="customers-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Date</th>
                      <th>Total</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {orders.map((order) => (
                      <tr key={order._id}>
                        <td>{order._id.slice(-8)}</td>
                        <td>{formatDate(order.createdAt)}</td>
                        <td>
                          {Number(order.totalAmount).toFixed(2)} Birr
                        </td>
                      <td>
  <span className={`order-status-badge ${order.status}`}>
    {order.status}
  </span>
</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <div className="admin-customers">
      <div className="customers-heading">
        <div>
          <h2>Customer Management</h2>
          <p>Manage your registered Nexa customers.</p>
        </div>

        <div className="customers-total">
          <FaUsers />
          <span>{customers.length} Customers</span>
        </div>
      </div>

      <div className="customer-statistics">
        <div className="customer-stat-card">
          <h3>Total Customers</h3>
          <p>{statistics.totalCustomers}</p>
        </div>

        <div className="customer-stat-card">
          <h3>Active Customers</h3>
          <p>{statistics.activeCustomers}</p>
        </div>

        <div className="customer-stat-card">
          <h3>Inactive Customers</h3>
          <p>{statistics.inactiveCustomers}</p>
        </div>
      </div>

      <div className="customers-search">
        <FaSearch />
        <input
          type="search"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="customer-filter">
        <label htmlFor="customer-status">Filter by status:</label>

        <select
          id="customer-status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Customers</option>
          <option value="active">Active Customers</option>
          <option value="inactive">Inactive Customers</option>
        </select>
      </div>

      {error && <div className="customers-error">{error}</div>}

      {loading ? (
        <p>Loading customers...</p>
      ) : filteredCustomers.length === 0 ? (
        <p>No customers found.</p>
      ) : (
        <div className="customers-table-wrapper">
          <table className="customers-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Registered</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredCustomers.map((customer) => (
                <tr key={customer._id}>
                  <td>{customer.fullName}</td>
                  <td>{customer.email}</td>
                  <td>{customer.phone || "N/A"}</td>
                  <td>{formatDate(customer.createdAt)}</td>

                  <td>
                    {customer.isActive === false ? "Inactive" : "Active"}
                  </td>

                  <td>
                    <button
                      className="customer-view-button"
                      onClick={() => fetchCustomerDetails(customer._id)}
                    >
                      <FaEye /> View
                    </button>

                    <button
                      className="customer-view-button"
                      onClick={() => updateCustomerStatus(customer)}
                    >
                      {customer.isActive === false ? (
                        <>
                          <FaToggleOff /> Activate
                        </>
                      ) : (
                        <>
                          <FaToggleOn /> Deactivate
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminCustomers;

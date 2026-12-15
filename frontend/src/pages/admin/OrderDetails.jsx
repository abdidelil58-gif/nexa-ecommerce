
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  FaArrowLeft,
  FaUser,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaBox,
  FaCalendarAlt,
  FaShoppingBag
} from "react-icons/fa";

import "./OrderDetails.css";

const API_URL = "https://nexa-ecommerce.onrender.com/api/orders";

function OrderDetails() {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/${id}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Could not load order");
        }

        setOrder(data.order);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <main className="order-details-page">
        <div className="order-details-message">
          Loading order details...
        </div>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="order-details-page">
        <div className="order-details-message order-details-error">
          {error || "Order not found"}
          <Link to="/admin/orders">Back to Orders</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="order-details-page">
      <div className="order-details-container">

        <Link to="/admin/orders" className="order-back-link">
          <FaArrowLeft />
          Back to Orders
        </Link>

        <div className="order-details-heading">
          <div>
            <span>ORDER MANAGEMENT</span>
            <h1>Order Details</h1>
            <p>
              Order #{order._id.slice(-8).toUpperCase()}
            </p>
          </div>

          <span className={`order-details-status status-${order.status}`}>
            {order.status}
          </span>
        </div>

        <div className="order-details-grid">

          <section className="order-details-card">
            <h2>
              <FaUser />
              Customer Information
            </h2>

            <div className="order-info-row">
              <FaUser />
              <div>
                <small>Full Name</small>
                <strong>{order.customer?.fullName}</strong>
              </div>
            </div>

            <div className="order-info-row">
              <FaEnvelope />
              <div>
                <small>Email Address</small>
                <strong>{order.customer?.email}</strong>
              </div>
            </div>

            <div className="order-info-row">
              <FaPhone />
              <div>
                <small>Phone Number</small>
                <strong>{order.customer?.phone}</strong>
              </div>
            </div>

            <div className="order-info-row">
              <FaMapMarkerAlt />
              <div>
                <small>Delivery Address</small>
                <strong>
                  {order.customer?.address}, {order.customer?.city}
                </strong>
              </div>
            </div>
          </section>

          <section className="order-details-card">
            <h2>
              <FaShoppingBag />
              Order Information
            </h2>

            <div className="order-info-row">
              <FaBox />
              <div>
                <small>Order ID</small>
                <strong>{order._id}</strong>
              </div>
            </div>

            <div className="order-info-row">
              <FaCalendarAlt />
              <div>
                <small>Order Date</small>
                <strong>
                  {new Date(order.createdAt).toLocaleString()}
                </strong>
              </div>
            </div>

            <div className="order-info-row">
              <FaBox />
              <div>
                <small>Total Products</small>
                <strong>{order.items?.length || 0}</strong>
              </div>
            </div>
          </section>
        </div>

        <section className="order-details-card order-products-card">
          <h2>
            <FaShoppingBag />
            Ordered Products
          </h2>

          <div className="order-products-table-wrapper">
            <table className="order-products-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Product ID</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Subtotal</th>
                </tr>
              </thead>

              <tbody>
                {order.items?.map((item, index) => (
                  <tr key={`${item.productId}-${index}`}>
                    <td><strong>{item.name}</strong></td>
                    <td>{item.productId}</td>
                    <td>${Number(item.price).toFixed(2)}</td>
                    <td>{item.quantity}</td>
                    <td>
                      <strong>
                        ${(Number(item.price) * item.quantity).toFixed(2)}
                      </strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="order-grand-total">
            <span>Total Amount</span>
            <strong>
              ${Number(order.totalAmount).toFixed(2)}
            </strong>
          </div>
        </section>

      </div>
    </main>
  );
}

export default OrderDetails;

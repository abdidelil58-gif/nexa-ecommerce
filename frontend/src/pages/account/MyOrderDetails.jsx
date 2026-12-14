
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

import { getMyOrderById } from "../../services/orderService";
import "./MyOrderDetails.css";
const trackingSteps = [
  {
    status: "pending",
    title: "Order Placed",
    description: "Your order has been received."
  },
  {
    status: "processing",
    title: "Processing",
    description: "Your order is being prepared."
  },
  {
    status: "shipped",
    title: "Shipped",
    description: "Your order is on the way."
  },
  {
    status: "delivered",
    title: "Delivered",
    description: "Your order has been delivered."
  }
];
function OrderTracking({ status }) {
  if (status === "cancelled") {
    return (
      <section className="my-order-details-card my-order-tracking">
        <h2>Order Tracking</h2>
        <p className="order-timeline-cancelled">
          This order has been cancelled.
        </p>
      </section>
    );
  }

  const currentIndex = trackingSteps.findIndex(
    (step) => step.status === status
  );

  return (
    <section className="my-order-details-card my-order-tracking">
      <h2>Order Tracking</h2>

      <div className="order-timeline">
        {trackingSteps.map((step, index) => {
          const completed = currentIndex >= index;

          return (
            <div
              key={step.status}
              className={`order-timeline-step ${
                completed ? "completed" : ""
              }`}
            >
              <div className="order-timeline-icon">
                {completed ? "✓" : index + 1}
              </div>

              <div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
function MyOrderDetails() {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const data = await getMyOrderById(id);
        setOrder(data.order);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load order details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  if (loading) {
    return <main className="my-order-details-page">Loading order details...</main>;
  }

  if (error || !order) {
    return (
      <main className="my-order-details-page">
        <p className="my-order-details-error">
          {error || "Order not found"}
        </p>
        <Link to="/account/orders">Back to My Orders</Link>
      </main>
    );
  }

  return (
    <main className="my-order-details-page">
      <div className="my-order-details-container">

        <Link to="/account/orders" className="my-order-back">
          <FaArrowLeft /> Back to My Orders
        </Link>

        <header className="my-order-heading">
          <div>
            <span>MY ACCOUNT</span>
            <h1>Order Details</h1>
            <p>Order #{order._id.slice(-8).toUpperCase()}</p>
          </div>

          <span className={`my-order-status ${order.status}`}>
            {order.status}
          </span>
        </header>

        <div className="my-order-details-grid">
          <section className="my-order-details-card">
            <h2><FaUser /> Customer Information</h2>

            <p><FaUser /> {order.customer?.fullName}</p>
            <p><FaEnvelope /> {order.customer?.email}</p>
            <p><FaPhone /> {order.customer?.phone}</p>
            <p>
              <FaMapMarkerAlt />
              {order.customer?.address}, {order.customer?.city}
            </p>
          </section>

          <section className="my-order-details-card">
            <h2><FaShoppingBag /> Order Information</h2>

            <p><FaBox /> Order ID: {order._id}</p>
            <p>
              <FaCalendarAlt />
              {new Date(order.createdAt).toLocaleString()}
            </p>
            <p><FaBox /> {order.items?.length || 0} products</p>
          </section>
        </div>
                 <OrderTracking status={order.status} />
        <section className="my-order-details-card my-order-products">
          <h2><FaShoppingBag /> Ordered Products</h2>

          <div className="my-order-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Subtotal</th>
                </tr>
              </thead>

              <tbody>
                {order.items?.map((item, index) => (
                  <tr key={`${item.productId}-${index}`}>
                    <td>{item.name}</td>
                    <td>${Number(item.price).toFixed(2)}</td>
                    <td>{item.quantity}</td>
                    <td>
                      ${(Number(item.price) * item.quantity).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="my-order-grand-total">
            <span>Total Amount</span>
            <strong>${Number(order.totalAmount).toFixed(2)}</strong>
          </div>
        </section>

      </div>
    </main>
  );
}

export default MyOrderDetails;

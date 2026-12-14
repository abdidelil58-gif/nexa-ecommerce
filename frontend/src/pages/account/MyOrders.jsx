
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyOrders } from "../../services/orderService";
import { FaBoxOpen, FaShoppingBag, FaClock, FaEye } from "react-icons/fa";
import "./MyOrders.css";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const data = await getMyOrders();
        setOrders(data.orders || []);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load your orders.");
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  if (loading) {
    return <div className="my-orders"><h2>Loading orders...</h2></div>;
  }

  return (
    <div className="my-orders">
      <div className="my-orders-header">
        <div>
          <h1>My Orders</h1>
          <p>View and track your purchases.</p>
        </div>
        <FaBoxOpen />
      </div>

      {error && <p className="orders-error">{error}</p>}

      {!error && orders.length === 0 && (
        <div className="orders-empty">
          <FaShoppingBag />
          <h2>No orders yet</h2>
          <p>Your orders will appear here after checkout.</p>
          <Link to="/shop">Start Shopping</Link>
        </div>
      )}

      <div className="orders-list">
        {orders.map((order) => (
          <div className="customer-order-card" key={order._id}>
            <div className="customer-order-top">
              <div>
                <span>Order ID</span>
                <strong>#{order._id.slice(-8).toUpperCase()}</strong>
              </div>

              <span className={`order-status ${order.status}`}>
                {order.status}
              </span>
            </div>

            <div className="customer-order-info">
              <p>
                <FaClock />
                {new Date(order.createdAt).toLocaleDateString()}
              </p>
              <p>{order.items?.length || 0} products</p>
              <strong>${Number(order.totalAmount).toFixed(2)}</strong>
            </div>

            <div className="customer-order-products">
              {order.items?.map((item, index) => (
                <p key={index}>
                  {item.name} × {item.quantity}
                </p>
              ))}
            </div>

            <Link
              to={`/account/orders/${order._id}`}
              className="customer-order-details-link"
            >
              <FaEye /> View Details
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

export default MyOrders;

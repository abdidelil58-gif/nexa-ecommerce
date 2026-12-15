
import { useCallback, useEffect, useState } from "react";
import {
  FaBell,
  FaShoppingBag,
  FaExclamationTriangle,
  FaBoxOpen,
  FaCheck,
  FaCheckDouble,
  FaTrash,
  FaSync
} from "react-icons/fa";

import "./AdminNotifications.css";

const API_URL = "https://nexa-ecommerce.onrender.com/api/notifications";

function AdminNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getToken = () => localStorage.getItem("nexa-token");

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${getToken()}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load notifications.");
      }

      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const markAsRead = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}/read`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${getToken()}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not mark as read.");
      }

      await fetchNotifications();
    } catch (err) {
      setError(err.message);
    }
  };

  const markAllAsRead = async () => {
    try {
      const response = await fetch(`${API_URL}/read-all`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${getToken()}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not mark all as read.");
      }

      await fetchNotifications();
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteNotification = async (id) => {
    if (!window.confirm("Delete this notification?")) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${getToken()}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not delete notification.");
      }

      await fetchNotifications();
    } catch (err) {
      setError(err.message);
    }
  };

  const getIcon = (type) => {
    if (type === "order") return <FaShoppingBag />;
    if (type === "out-of-stock") return <FaBoxOpen />;
    return <FaExclamationTriangle />;
  };

  const filteredNotifications = notifications.filter((notification) => {
    if (filter === "unread") return !notification.isRead;
    if (filter === "order") return notification.type === "order";
    if (filter === "inventory") {
      return ["low-stock", "out-of-stock"].includes(notification.type);
    }
    return true;
  });

  const formatDate = (date) => {
    return new Date(date).toLocaleString();
  };

  return (
    <main className="admin-notifications-page">
      <div className="admin-notifications-container">

        <div className="notifications-header">
          <div>
            <span className="notifications-eyebrow">
              NEXA ADMIN CENTER
            </span>
            <h1>
              <FaBell /> Notifications
            </h1>
            <p>Stay updated about orders and inventory activities.</p>
          </div>

          <button
            className="notification-refresh-btn"
            onClick={fetchNotifications}
            disabled={loading}
          >
            <FaSync className={loading ? "notification-spinning" : ""} />
            Refresh
          </button>
        </div>

        <div className="notification-stats">
          <div className="notification-stat-card">
            <span>Total Notifications</span>
            <strong>{notifications.length}</strong>
          </div>

          <div className="notification-stat-card unread-stat">
            <span>Unread Notifications</span>
            <strong>{unreadCount}</strong>
          </div>

          <div className="notification-stat-card">
            <span>Read Notifications</span>
            <strong>{notifications.filter((item) => item.isRead).length}</strong>
          </div>
        </div>

        <div className="notifications-toolbar">
          <div className="notification-filters">
            {[
              ["all", "All"],
              ["unread", "Unread"],
              ["order", "Orders"],
              ["inventory", "Inventory"]
            ].map(([value, label]) => (
              <button
                key={value}
                className={filter === value ? "active" : ""}
                onClick={() => setFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            className="mark-all-btn"
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
          >
            <FaCheckDouble /> Mark all as read
          </button>
        </div>

        {error && (
          <div className="notifications-error">
            {error}
          </div>
        )}

        {loading ? (
          <div className="notifications-empty">
            Loading notifications...
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="notifications-empty">
            <FaBell />
            <h3>No notifications found</h3>
            <p>New order and inventory notifications will appear here.</p>
          </div>
        ) : (
          <div className="notifications-list">
            {filteredNotifications.map((notification) => (
              <article
                key={notification._id}
                className={`notification-card ${
                  notification.isRead ? "is-read" : "is-unread"
                }`}
              >
                <div className={`notification-icon ${notification.type}`}>
                  {getIcon(notification.type)}
                </div>

                <div className="notification-content">
                  <div className="notification-title-row">
                    <h3>{notification.title}</h3>
                    {!notification.isRead && (
                      <span className="unread-indicator">NEW</span>
                    )}
                  </div>

                  <p>{notification.message}</p>

                  <span className="notification-date">
                    {formatDate(notification.createdAt)}
                  </span>
                </div>

                <div className="notification-actions">
                  {!notification.isRead && (
                    <button
                      title="Mark as read"
                      onClick={() => markAsRead(notification._id)}
                    >
                      <FaCheck />
                    </button>
                  )}

                  <button
                    className="delete-notification-btn"
                    title="Delete notification"
                    onClick={() => deleteNotification(notification._id)}
                  >
                    <FaTrash />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

      </div>
    </main>
  );
}

export default AdminNotifications;

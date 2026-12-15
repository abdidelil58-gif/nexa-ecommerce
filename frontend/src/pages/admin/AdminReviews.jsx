
import { useEffect, useState } from "react";
import { FaStar, FaTrash, FaCommentDots } from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import "./AdminReviews.css";

const API_URL = "https://nexa-ecommerce.onrender.com/api/reviews";

function AdminReviews() {
  const { token } = useAuth();

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/admin/all`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load reviews");
      }

      setReviews(data.reviews || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchReviews();
    }
  }, [token]);

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this review?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      const response = await fetch(`${API_URL}/admin/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete review");
      }

      setReviews((previous) =>
        previous.filter((review) => review._id !== id)
      );
    } catch (err) {
      alert(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce((total, review) => total + review.rating, 0) /
          reviews.length
        ).toFixed(1)
      : "0.0";

  const fiveStarReviews = reviews.filter(
    (review) => review.rating === 5
  ).length;

  if (loading) {
    return <div className="admin-reviews-loading">Loading reviews...</div>;
  }

  return (
    <div className="admin-reviews-page">
      <div className="admin-reviews-container">
        <div className="admin-reviews-header">
          <div>
            <span className="admin-reviews-eyebrow">CUSTOMER FEEDBACK</span>
            <h1>Reviews Management</h1>
            <p>Monitor and manage customer product reviews.</p>
          </div>

          <div className="admin-reviews-header-icon">
            <FaCommentDots />
          </div>
        </div>

        {error && <div className="admin-reviews-error">{error}</div>}

        <div className="admin-reviews-stats">
          <div className="admin-review-stat">
            <span>Total Reviews</span>
            <h2>{reviews.length}</h2>
            <FaCommentDots />
          </div>

          <div className="admin-review-stat">
            <span>Average Rating</span>
            <h2>{averageRating} / 5</h2>
            <FaStar />
          </div>

          <div className="admin-review-stat">
            <span>Five-Star Reviews</span>
            <h2>{fiveStarReviews}</h2>
            <FaStar />
          </div>
        </div>

        <div className="admin-reviews-table-card">
          <div className="admin-reviews-table-header">
            <div>
              <h2>Customer Reviews</h2>
              <p>All submitted product reviews</p>
            </div>

            <button onClick={fetchReviews} className="reviews-refresh-btn">
              Refresh
            </button>
          </div>

          {reviews.length === 0 ? (
            <div className="admin-reviews-empty">
              <FaCommentDots />
              <h3>No reviews found</h3>
              <p>Customer reviews will appear here.</p>
            </div>
          ) : (
            <div className="admin-reviews-table-wrapper">
              <table className="admin-reviews-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Product ID</th>
                    <th>Rating</th>
                    <th>Comment</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {reviews.map((review) => (
                    <tr key={review._id}>
                      <td className="review-customer">
                        <strong>{review.name}</strong>
                      </td>

                      <td>#{review.productId}</td>

                      <td>
                        <div className="review-stars">
                          {Array.from({ length: 5 }, (_, index) => (
                            <FaStar
                              key={index}
                              className={
                                index < review.rating ? "star-filled" : ""
                              }
                            />
                          ))}
                        </div>
                      </td>

                      <td className="review-comment">
                        {review.comment}
                      </td>

                      <td>
                        {review.createdAt
                          ? new Date(review.createdAt).toLocaleDateString()
                          : "N/A"}
                      </td>

                      <td>
                        <button
                          className="review-delete-btn"
                          onClick={() => handleDelete(review._id)}
                          disabled={deletingId === review._id}
                          title="Delete review"
                        >
                          <FaTrash />
                          {deletingId === review._id ? "Deleting..." : "Delete"}
                        </button>
                      </td>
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

export default AdminReviews;

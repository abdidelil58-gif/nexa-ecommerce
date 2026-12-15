
import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  FaStar,
  FaShoppingBag,
  FaArrowLeft,
  FaHeart,
  FaMinus,
  FaPlus,
  FaCheck,
  FaEdit,
  FaTrash,
  FaTimes
} from "react-icons/fa";

import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { useAuth } from "../../context/AuthContext";

import {
  getProductReviews,
  createReview,
  updateMyReview,
  deleteMyReview
} from "../../services/reviewService";

import "./ProductDetails.css";

function ProductDetails() {
  const { id } = useParams();

  const { addToCart } = useCart();
  const { customer, isAuthenticated } = useAuth();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [product, setProduct] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const [productLoading, setProductLoading] = useState(true);
  const [productError, setProductError] = useState("");

  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);

  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewError, setReviewError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [editingReviewId, setEditingReviewId] = useState(null);
  const [deletingReviewId, setDeletingReviewId] = useState(null);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setProductLoading(true);
        setProductError("");

        const response = await fetch(
          `https://nexa-ecommerce.onrender.com/api/products/${id}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Product not found");
        }

        setProduct(data.product);
        setSelectedImage(0);
      } catch (error) {
        setProductError(error.message);
      } finally {
        setProductLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  useEffect(() => {
    const fetchAllProducts = async () => {
      try {
        const response = await fetch(
          "https://nexa-ecommerce.onrender.com/api/products"
        );

        if (!response.ok) return;

        const data = await response.json();
        setAllProducts(data.products || []);
      } catch (error) {
        console.error("Could not load related products:", error);
      }
    };

    fetchAllProducts();
  }, []);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        setReviewsLoading(true);
        setReviewError("");

        const data = await getProductReviews(id);

        setReviews(data.reviews || []);
      } catch (error) {
        setReviewError(
          error.response?.data?.message ||
          error.message ||
          "Failed to load reviews."
        );
      } finally {
        setReviewsLoading(false);
      }
    };

    fetchReviews();
  }, [id]);

  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce(
            (total, review) => total + Number(review.rating),
            0
          ) / reviews.length
        ).toFixed(1)
      : "0.0";

  const totalReviews = reviews.length;

  const resetReviewForm = () => {
    setEditingReviewId(null);
    setReviewRating(5);
    setReviewComment("");
    setReviewError("");
  };

  const submitReview = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      setReviewError("Please log in to submit a review.");
      return;
    }

    if (!reviewComment.trim()) {
      setReviewError("Please enter your review comment.");
      return;
    }

    try {
      setSubmitting(true);
      setReviewError("");

      if (editingReviewId) {
        const data = await updateMyReview(editingReviewId, {
          rating: Number(reviewRating),
          comment: reviewComment.trim()
        });

        setReviews((prev) =>
          prev.map((review) =>
            review._id === editingReviewId
              ? data.review
              : review
          )
        );
      } else {
        const data = await createReview({
          productId: Number(id),
          rating: Number(reviewRating),
          comment: reviewComment.trim()
        });

        setReviews((prev) => [data.review, ...prev]);
      }

      resetReviewForm();
    } catch (error) {
      setReviewError(
        error.response?.data?.message ||
        error.message ||
        "Failed to save review."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditReview = (review) => {
    setEditingReviewId(review._id);
    setReviewRating(Number(review.rating));
    setReviewComment(review.comment);
    setReviewError("");

    document.querySelector(".review-form")?.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  };

  const handleDeleteReview = async (reviewId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this review?"
    );

    if (!confirmed) return;

    try {
      setDeletingReviewId(reviewId);
      setReviewError("");

      await deleteMyReview(reviewId);

      setReviews((prev) =>
        prev.filter((review) => review._id !== reviewId)
      );

      if (editingReviewId === reviewId) {
        resetReviewForm();
      }
    } catch (error) {
      setReviewError(
        error.response?.data?.message ||
        error.message ||
        "Failed to delete review."
      );
    } finally {
      setDeletingReviewId(null);
    }
  };

  if (productLoading) {
    return (
      <div className="container product-not-found">
        <h2>Loading product...</h2>
      </div>
    );
  }

  if (productError || !product) {
    return (
      <div className="container product-not-found">
        <h2>{productError || "Product Not Found"}</h2>
        <Link to="/shop">Return to Shop</Link>
      </div>
    );
  }

  const productImages =
    product.images?.length > 0
      ? product.images
      : [product.image];

  const relatedProducts = allProducts.filter(
    (item) =>
      item.category === product.category &&
      item.id !== product.id
  );

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setAdded(true);

    setTimeout(() => {
      setAdded(false);
    }, 2500);
  };

  const handleWishlist = () => {
    toggleWishlist(product);
  };

  return (
    <main className="modern-product-page">
      <div className="container">
        <Link to="/shop" className="modern-back-link">
          <FaArrowLeft />
          Back to Shop
        </Link>

        <div className="modern-product-grid">
          <div className="modern-gallery">
            <div className="modern-product-image">
              <span className="product-image-label">
                NEXA COLLECTION
              </span>

              <img
                src={productImages[selectedImage]}
                alt={product.name}
                key={productImages[selectedImage]}
              />

              <button
                className={`modern-wishlist-btn ${
                  isInWishlist(product.id) ? "active" : ""
                }`}
                onClick={handleWishlist}
                aria-label="Toggle wishlist"
              >
                <FaHeart />
              </button>
            </div>

            {productImages.length > 1 && (
              <div className="modern-thumbnails">
                {productImages.map((image, index) => (
                  <button
                    key={image}
                    className={`modern-thumbnail ${
                      selectedImage === index ? "active" : ""
                    }`}
                    onClick={() => setSelectedImage(index)}
                    aria-label={`View image ${index + 1}`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} view ${index + 1}`}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="modern-product-info">
            <span className="modern-product-category">
              {product.category}
            </span>

            <h1>{product.name}</h1>

            <div className="modern-rating">
              <div className="modern-stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <FaStar
                    key={star}
                    className={
                      star <= Math.round(Number(averageRating))
                        ? "active"
                        : ""
                    }
                  />
                ))}
              </div>

              <span>
                {averageRating} / 5 ({totalReviews} reviews)
              </span>
            </div>

            <h2 className="modern-product-price">
              ${Number(product.price).toFixed(2)}
            </h2>

            <div className="modern-divider"></div>

            <p className="modern-product-description">
              {product.description}
            </p>

            <div className="modern-quantity-section">
              <span>Quantity</span>

              <div className="modern-quantity-control">
                <button
                  onClick={() =>
                    setQuantity((prev) => Math.max(1, prev - 1))
                  }
                  disabled={quantity === 1}
                  aria-label="Decrease quantity"
                >
                  <FaMinus />
                </button>

                <span>{quantity}</span>

                <button
                  onClick={() =>
                    setQuantity((prev) => prev + 1)
                  }
                  aria-label="Increase quantity"
                >
                  <FaPlus />
                </button>
              </div>
            </div>

            <div className="modern-product-total">
              <span>Total Price</span>

              <strong>
                ${(product.price * quantity).toFixed(2)}
              </strong>
            </div>

            <button
              className="modern-add-cart-btn"
              onClick={handleAddToCart}
            >
              <FaShoppingBag />
              Add to Cart
            </button>

            <button
              className={`modern-add-wishlist-btn ${
                isInWishlist(product.id) ? "active" : ""
              }`}
              onClick={handleWishlist}
            >
              <FaHeart />

              {isInWishlist(product.id)
                ? "Remove from Wishlist"
                : "Add to Wishlist"}
            </button>

            {added && (
              <div className="modern-cart-success">
                <FaCheck />
                {quantity} item(s) successfully added to your cart!
              </div>
            )}

            <div className="modern-product-benefits">
              <div>
                <FaCheck /> Quality Products
              </div>

              <div>
                <FaCheck /> Secure Checkout
              </div>

              <div>
                <FaCheck /> Easy Shopping
              </div>
            </div>
          </div>
        </div>

        <section className="reviews-section">
          <div className="reviews-heading">
            <h2>Customer Reviews</h2>
            <p>
              See what our customers think about this product.
            </p>
          </div>

          <div className="reviews-layout">
            <div className="reviews-list">
              <h3>{totalReviews} Reviews</h3>

              {reviewsLoading && <p>Loading reviews...</p>}

              {reviewError && (
                <p className="review-error">{reviewError}</p>
              )}

              {!reviewsLoading && reviews.length === 0 && (
                <p>
                  No reviews yet. Be the first to review!
                </p>
              )}

              {!reviewsLoading &&
                reviews.map((review) => {
                  const isOwner =
                    isAuthenticated &&
                    review.customerId &&
                    String(review.customerId) ===
                      String(customer?._id || customer?.id);

                  return (
                    <div
                      className="review-card"
                      key={review._id}
                    >
                      <div className="review-top">
                        <div className="review-user">
                          <div className="review-avatar">
                            {review.name?.charAt(0).toUpperCase()}
                          </div>

                          <div className="review-user-info">
                            <h4>{review.name}</h4>

                            <span>
                              {new Date(
                                review.createdAt
                              ).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        <div className="review-stars">
                          {"★".repeat(review.rating)}
                          {"☆".repeat(5 - review.rating)}
                        </div>
                      </div>

                      <p>{review.comment}</p>

                      {isOwner && (
                        <div className="review-actions">
                          <button
                            type="button"
                            onClick={() => handleEditReview(review)}
                            disabled={submitting || Boolean(deletingReviewId)}
                          >
                            <FaEdit /> Edit
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleDeleteReview(review._id)
                            }
                            disabled={
                              deletingReviewId === review._id ||
                              submitting
                            }
                          >
                            <FaTrash />
                            {deletingReviewId === review._id
                              ? "Deleting..."
                              : "Delete"}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>

            {isAuthenticated ? (
              <form
                className="review-form"
                onSubmit={submitReview}
              >
                <h3>
                  {editingReviewId
                    ? "Edit Your Review"
                    : "Write a Review"}
                </h3>

                <p>
                  Reviewing as:{" "}
                  <strong>{customer?.fullName}</strong>
                </p>

                <label>Your Rating</label>

                <select
                  value={reviewRating}
                  onChange={(e) =>
                    setReviewRating(Number(e.target.value))
                  }
                >
                  <option value={5}>★★★★★ - Excellent</option>
                  <option value={4}>★★★★ - Very Good</option>
                  <option value={3}>★★★ - Good</option>
                  <option value={2}>★★ - Fair</option>
                  <option value={1}>★ - Poor</option>
                </select>

                <label>Your Review</label>

                <textarea
                  placeholder="Share your experience..."
                  value={reviewComment}
                  onChange={(e) =>
                    setReviewComment(e.target.value)
                  }
                  required
                />

                <button type="submit" disabled={submitting}>
                  {submitting
                    ? "Saving..."
                    : editingReviewId
                      ? "Update Review"
                      : "Submit Review"}
                </button>

                {editingReviewId && (
                  <button
                    type="button"
                    onClick={resetReviewForm}
                    disabled={submitting}
                  >
                    <FaTimes /> Cancel Edit
                  </button>
                )}
              </form>
            ) : (
              <div className="review-form">
                <h3>Write a Review</h3>
                <p>Please log in to write a product review.</p>
                <Link to="/login">Login to Continue</Link>
              </div>
            )}
          </div>
        </section>

        {relatedProducts.length > 0 && (
          <section className="modern-related-section">
            <div className="modern-related-heading">
              <div>
                <span>YOU MAY ALSO LIKE</span>
                <h2>Related Products</h2>
              </div>

              <Link to="/shop">View All Products</Link>
            </div>

            <div className="modern-related-grid">
              {relatedProducts.map((item) => (
                <Link
                  to={`/product/${item.id}`}
                  className="modern-related-card"
                  key={item.id}
                >
                  <div className="modern-related-image">
                    <img src={item.image} alt={item.name} />
                  </div>

                  <div className="modern-related-info">
                    <span>{item.category}</span>
                    <h3>{item.name}</h3>

                    <strong>
                      ${Number(item.price).toFixed(2)}
                    </strong>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export default ProductDetails;

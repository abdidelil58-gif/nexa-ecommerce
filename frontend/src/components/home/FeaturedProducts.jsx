
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaStar, FaShoppingBag } from "react-icons/fa";

function FeaturedProducts() {
  const [products, setProducts] = useState([]);
  const [ratings, setRatings] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "https://nexa-ecommerce.onrender.com/api/products"
        );

        if (!response.ok) {
          throw new Error("Failed to load featured products.");
        }

        const data = await response.json();
        const featured = (data.products || []).slice(0, 4);

        setProducts(featured);

        const ratingResults = await Promise.all(
          featured.map(async (product) => {
            try {
              const reviewResponse = await fetch(
                `https://nexa-ecommerce.onrender.com/api/reviews/${product.id}`
              );

              if (!reviewResponse.ok) {
                return [
                  product.id,
                  { average: Number(product.rating) || 0, count: 0 }
                ];
              }

              const reviewData = await reviewResponse.json();
              const reviews = reviewData.reviews || [];

              const average = reviews.length
                ? reviews.reduce(
                    (total, review) => total + Number(review.rating),
                    0
                  ) / reviews.length
                : Number(product.rating) || 0;

              return [
                product.id,
                { average, count: reviews.length }
              ];
            } catch {
              return [
                product.id,
                { average: Number(product.rating) || 0, count: 0 }
              ];
            }
          })
        );

        setRatings(Object.fromEntries(ratingResults));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <section className="featured-section">
      <div className="container">
        <div className="section-heading">
          <div>
            <span>OUR COLLECTION</span>
            <h2>Featured Products</h2>
          </div>

          <Link to="/shop">View All →</Link>
        </div>

        {loading && (
          <p>Loading featured products...</p>
        )}

        {error && (
          <p className="error-message">{error}</p>
        )}

        {!loading && !error && products.length === 0 && (
          <p>No featured products available.</p>
        )}

        {!loading && !error && products.length > 0 && (
          <div className="product-grid">
            {products.map((product) => {
              const rating = ratings[product.id]?.average ?? 0;
              const reviewCount = ratings[product.id]?.count ?? 0;

              return (
                <div className="product-card" key={product.id}>
                  <div className="product-image">
                    <img
                      src={product.image}
                      alt={product.name}
                    />

                    {Number(product.oldPrice) > Number(product.price) && (
                      <span className="product-sale">SALE</span>
                    )}
                  </div>

                  <div className="product-info">
                    <span className="product-category">
                      {product.category}
                    </span>

                    <h3>{product.name}</h3>

                    <div className="product-rating">
                      <div className="product-stars">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <FaStar
                            key={star}
                            className={
                              star <= Math.round(rating)
                                ? "active"
                                : "inactive"
                            }
                          />
                        ))}
                      </div>

                      <span>
                        {rating.toFixed(1)} ({reviewCount})
                      </span>
                    </div>

                    <div className="product-price">
                      <strong>
                        ${Number(product.price).toFixed(2)}
                      </strong>

                      {Number(product.oldPrice) > Number(product.price) && (
                        <del>
                          ${Number(product.oldPrice).toFixed(2)}
                        </del>
                      )}
                    </div>

                    <Link
                      to={`/product/${product.id}`}
                      className="add-cart-btn"
                    >
                      <FaShoppingBag />
                      View Product
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default FeaturedProducts;

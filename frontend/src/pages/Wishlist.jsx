import { Link } from "react-router-dom";
import { FaHeart, FaTrash, FaShoppingBag } from "react-icons/fa";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import "./Wishlist.css";

function Wishlist() {
  const {
    wishlistItems,
    removeFromWishlist,
    clearWishlist
  } = useWishlist();

  const { addToCart } = useCart();

  const handleMoveAllToCart = () => {
    wishlistItems.forEach((product) => {
      addToCart(product, 1);
    });

    clearWishlist();
  };

  return (
    <main className="wishlist-page">
      <section className="wishlist-header">
        <div className="container">
          <span>YOUR FAVORITES</span>
          <h1>My Wishlist</h1>
          <p>All the products you love, in one place.</p>
        </div>
      </section>

      <section className="container wishlist-content">
        <div className="wishlist-top">
          <h2>Saved Products</h2>

          <div className="wishlist-top-actions">
            <span>{wishlistItems.length} Items</span>

            {wishlistItems.length > 0 && (
              <>
                <button
                  className="wishlist-move-all-btn"
                  onClick={handleMoveAllToCart}
                >
                  <FaShoppingBag /> Move All to Cart
                </button>

                <button
                  className="wishlist-clear-btn"
                  onClick={() => {
                    if (
                      window.confirm(
                        "Are you sure you want to clear your wishlist?"
                      )
                    ) {
                      clearWishlist();
                    }
                  }}
                >
                  Clear Wishlist
                </button>
              </>
            )}
          </div>
        </div>

        {wishlistItems.length === 0 ? (
          <div className="wishlist-empty">
            <FaHeart className="empty-heart" />
            <h2>Your wishlist is empty</h2>
            <p>
              You haven't saved any products yet. Explore our collection
              and add your favorites.
            </p>
            <Link to="/shop" className="wishlist-shop-btn">
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="wishlist-grid">
            {wishlistItems.map((product) => (
              <div className="wishlist-card" key={product.id}>
                <Link
                  to={`/product/${product.id}`}
                  className="wishlist-image"
                >
                  <img src={product.image} alt={product.name} />
                </Link>

                <div className="wishlist-info">
                  <span>{product.category}</span>

                  <h3>
                    <Link to={`/product/${product.id}`}>
                      {product.name}
                    </Link>
                  </h3>

                  <strong>
                    ${Number(product.price).toFixed(2)}
                  </strong>

                  <div className="wishlist-actions">
                    <button
                      className="wishlist-add-btn"
                      onClick={() => addToCart(product, 1)}
                    >
                      <FaShoppingBag /> Add to Cart
                    </button>

                    <button
                      className="wishlist-remove-btn"
                      onClick={() => removeFromWishlist(product.id)}
                      aria-label={`Remove ${product.name} from wishlist`}
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default Wishlist;
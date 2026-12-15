
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaStar,
  FaShoppingBag,
  FaSearch,
  FaHeart,
  FaChevronLeft,
  FaChevronRight
} from "react-icons/fa";

import { useWishlist } from "../../context/WishlistContext";
import { useCart } from "../../context/CartContext";

function Shop() {
  const navigate = useNavigate();

  const { addToCart, cartCount } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("default");
  const [ratings, setRatings] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const productsPerPage = 8;

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "https://nexa-ecommerce.onrender.com/api/products"
        );

        if (!response.ok) {
          throw new Error("Failed to load products");
        }

        const data = await response.json();
        setProducts(data.products || []);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    if (products.length === 0) return;

    const fetchRatings = async () => {
      try {
        const results = await Promise.all(
          products.map(async (product) => {
            try {
              const response = await fetch(
                `https://nexa-ecommerce.onrender.com/api/reviews/${product.id}`
              );

              if (!response.ok) {
                return [product.id, Number(product.rating) || 0];
              }

              const data = await response.json();
              const reviews = data.reviews || [];

              const average = reviews.length > 0
                ? reviews.reduce(
                    (total, review) =>
                      total + Number(review.rating),
                    0
                  ) / reviews.length
                : Number(product.rating) || 0;

              return [product.id, average];
            } catch {
              return [product.id, Number(product.rating) || 0];
            }
          })
        );

        setRatings(Object.fromEntries(results));
      } catch (error) {
        console.error("Rating loading error:", error);
      }
    };

    fetchRatings();
  }, [products]);

  const categories = [
    "All",
    ...new Set(
      products
        .map((product) => product.category)
        .filter(Boolean)
    )
  ];

  const productsWithRatings = products.map((product) => ({
    ...product,
    rating: ratings[product.id] ?? Number(product.rating) ?? 0
  }));

  const filteredProducts = productsWithRatings
    .filter((product) => {
      const searchTerm = search.trim().toLowerCase();

      const matchesSearch =
        product.name?.toLowerCase().includes(searchTerm) ||
        product.category?.toLowerCase().includes(searchTerm);

      const matchesCategory =
        category === "All" || product.category === category;

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sort === "low-high") return a.price - b.price;
      if (sort === "high-low") return b.price - a.price;
      if (sort === "rating") return b.rating - a.rating;
      return 0;
    });

  const totalPages = Math.ceil(
    filteredProducts.length / productsPerPage
  );

  const startIndex = (currentPage - 1) * productsPerPage;

  const currentProducts = filteredProducts.slice(
    startIndex,
    startIndex + productsPerPage
  );

  const changeSearch = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const changeCategory = (value) => {
    setCategory(value);
    setCurrentPage(1);
  };

  const changeSort = (value) => {
    setSort(value);
    setCurrentPage(1);
  };

  const openProduct = (productId) => {
    navigate(`/product/${productId}`);
  };

  const handleAddToCart = (e, product) => {
    e.stopPropagation();
    addToCart(product, 1);
  };

  if (loading) {
    return (
      <main className="shop-page">
        <div className="shop-empty">
          <h3>Loading products...</h3>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="shop-page">
        <div className="shop-empty">
          <h3>Could not load products</h3>
          <p>{error}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="shop-page">
      <div className="shop-header">
        <div className="container">
          <span>EXPLORE NEXA</span>
          <h1>Our Collection</h1>
          <p>
            Discover quality products for your everyday lifestyle.
          </p>
        </div>
      </div>

      <section className="shop-content container">
        <div className="shop-toolbar">
          <div className="shop-search">
            <FaSearch />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => changeSearch(e.target.value)}
            />
          </div>

          <select
            value={category}
            onChange={(e) => changeCategory(e.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item === "All" ? "All Categories" : item}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => changeSort(e.target.value)}
          >
            <option value="default">Sort By: Default</option>
            <option value="low-high">Price: Low to High</option>
            <option value="high-low">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>

          <div className="shop-cart-count">
            <FaShoppingBag />
            Cart: {cartCount}
          </div>
        </div>

        <div className="shop-results">
          <h2>Our Products</h2>
          <span>
            {filteredProducts.length} products found
          </span>
        </div>

        <div className="product-grid">
          {currentProducts.map((product) => (
            <div className="product-card" key={product.id}>
              <div
                className="product-image"
                onClick={() => openProduct(product.id)}
                style={{ cursor: "pointer" }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openProduct(product.id);
                  }
                }}
              >
                <img
                  src={product.image}
                  alt={product.name}
                />

                <button
                  type="button"
                  className={`wishlist-heart ${
                    isInWishlist(product.id) ? "active" : ""
                  }`}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    toggleWishlist(product);
                  }}
                  aria-label="Add to wishlist"
                >
                  <FaHeart />
                </button>
              </div>

              <div className="product-info">
                <span className="product-category">
                  {product.category}
                </span>

                <h3
                  onClick={() => openProduct(product.id)}
                  style={{ cursor: "pointer" }}
                >
                  {product.name}
                </h3>

                <div className="product-rating">
                  <FaStar />
                  <span>
                    {Number(product.rating).toFixed(1)}
                  </span>
                </div>

                <div className="product-price">
                  <strong>
                    ${Number(product.price).toFixed(2)}
                  </strong>
                </div>

                <button
                  className="add-cart-btn"
                  onClick={(e) => handleAddToCart(e, product)}
                >
                  <FaShoppingBag />
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="shop-empty">
            <h3>No products found</h3>
            <p>Try another search or category.</p>
          </div>
        )}

        {totalPages > 1 && (
          <div className="shop-pagination">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() =>
                setCurrentPage((page) => page - 1)
              }
            >
              <FaChevronLeft />
              Previous
            </button>

            <div className="shop-page-numbers">
              {Array.from(
                { length: totalPages },
                (_, index) => index + 1
              ).map((page) => (
                <button
                  type="button"
                  key={page}
                  className={
                    currentPage === page ? "active" : ""
                  }
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() =>
                setCurrentPage((page) => page + 1)
              }
            >
              Next
              <FaChevronRight />
            </button>
          </div>
        )}
      </section>
    </main>
  );
}

export default Shop;

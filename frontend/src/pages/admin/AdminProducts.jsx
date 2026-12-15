import { useEffect, useState } from "react";
import {
  FaBox,
  FaPlus,
  FaEdit,
  FaTrash,
  FaSearch,
  FaTimes,
  FaSave,
  FaBoxes,
  FaExclamationTriangle,
  FaCheckCircle,
  FaWarehouse,
  FaMinus,
  FaPlusCircle
} from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import "./AdminProducts.css";

const API_URL = "https://nexa-ecommerce.onrender.com/api/products";
const LOW_STOCK_LIMIT = 5;

const emptyForm = {
  name: "",
  category: "",
  price: "",
  oldPrice: "",
  image: "",
  images: "",
  rating: "0",
  description: "",
  stock: ""
};

function AdminProducts() {
  const { token } = useAuth();

  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [adjusting, setAdjusting] = useState(false);

  const [adjustingProduct, setAdjustingProduct] = useState(null);
  const [stockDirection, setStockDirection] = useState("add");
  const [stockAmount, setStockAmount] = useState("");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load products.");
      }

      setProducts(data.products || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value
    }));
  };

  const openAddForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
    setMessage("");
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setForm({
      name: product.name || "",
      category: product.category || "",
      price: product.price ?? "",
      oldPrice: product.oldPrice || "",
      image: product.image || "",
      images: (product.images || []).join("\n"),
      rating: product.rating ?? "0",
      description: product.description || "",
      stock: product.stock ?? ""
    });

    setEditingId(product.id);
    setError("");
    setMessage("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const stockValue = Number(form.stock);

    if (!Number.isSafeInteger(stockValue) || stockValue < 0) {
      setError("Stock must be a non-negative whole number.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const productData = {
        ...form,
        price: Number(form.price),
        oldPrice: Number(form.oldPrice) || 0,
        rating: Number(form.rating) || 0,
        stock: stockValue,
        images: form.images
          .split("\n")
          .map((url) => url.trim())
          .filter(Boolean)
      };

      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(productData)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save product.");
      }

      setMessage(data.message || "Product saved successfully.");
      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);

      await fetchProducts();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (product) => {
    const confirmed = window.confirm(
      `Deactivate "${product.name}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/${product.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to deactivate product.");
      }

      setMessage(data.message || "Product deactivated successfully.");
      await fetchProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const openStockAdjustment = (product) => {
    setAdjustingProduct(product);
    setStockDirection("add");
    setStockAmount("");
    setError("");
    setMessage("");
  };

  const closeStockAdjustment = () => {
    if (adjusting) return;

    setAdjustingProduct(null);
    setStockAmount("");
  };

  const handleStockAdjustment = async (e) => {
    e.preventDefault();

    const amount = Number(stockAmount);

    if (!Number.isSafeInteger(amount) || amount <= 0) {
      setError("Enter a positive whole-number quantity.");
      return;
    }

    const adjustment =
      stockDirection === "add" ? amount : -amount;

    if (
      stockDirection === "remove" &&
      amount > Number(adjustingProduct.stock)
    ) {
      setError(
        `Only ${adjustingProduct.stock} units are available.`
      );
      return;
    }

    try {
      setAdjusting(true);
      setError("");
      setMessage("");

      const response = await fetch(
        `${API_URL}/${adjustingProduct.id}/stock`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ adjustment })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to adjust stock.");
      }

      setMessage(
        `${adjustingProduct.name}: ${data.message} New stock: ${data.product.stock}.`
      );

      setAdjustingProduct(null);
      setStockAmount("");

      await fetchProducts();
    } catch (err) {
      setError(err.message);
    } finally {
      setAdjusting(false);
    }
  };

  const getStockStatus = (stock) => {
    const quantity = Number(stock);

    if (quantity === 0) {
      return {
        label: "Out of Stock",
        className: "out"
      };
    }

    if (quantity <= LOW_STOCK_LIMIT) {
      return {
        label: "Low Stock",
        className: "low"
      };
    }

    return {
      label: "In Stock",
      className: "in"
    };
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch = `${product.name} ${product.category}`
      .toLowerCase()
      .includes(search.toLowerCase());

    const stock = Number(product.stock);

    let matchesStock = true;

    if (stockFilter === "in") {
      matchesStock = stock > LOW_STOCK_LIMIT;
    } else if (stockFilter === "low") {
      matchesStock = stock > 0 && stock <= LOW_STOCK_LIMIT;
    } else if (stockFilter === "out") {
      matchesStock = stock === 0;
    }

    return matchesSearch && matchesStock;
  });

  const inStockCount = products.filter(
    (product) => Number(product.stock) > LOW_STOCK_LIMIT
  ).length;

  const lowStockCount = products.filter(
    (product) =>
      Number(product.stock) > 0 &&
      Number(product.stock) <= LOW_STOCK_LIMIT
  ).length;

  const outOfStockCount = products.filter(
    (product) => Number(product.stock) === 0
  ).length;

  return (
    <div className="admin-products">
      <div className="admin-products-heading">
        <div>
          <span className="products-eyebrow">NEXA ADMINISTRATION</span>
          <h2>Product Management</h2>
          <p>Manage products, prices, and inventory levels.</p>
        </div>

        <button
          className="product-add-button"
          onClick={openAddForm}
        >
          <FaPlus />
          Add Product
        </button>
      </div>

      <div className="product-statistics">
        <div className="product-stat-card">
          <div className="product-stat-icon total">
            <FaBox />
          </div>
          <div>
            <span>Total Products</span>
            <h3>{products.length}</h3>
          </div>
        </div>

        <div className="product-stat-card">
          <div className="product-stat-icon stocked">
            <FaCheckCircle />
          </div>
          <div>
            <span>In Stock</span>
            <h3>{inStockCount}</h3>
          </div>
        </div>

        <div className="product-stat-card">
          <div className="product-stat-icon low">
            <FaExclamationTriangle />
          </div>
          <div>
            <span>Low Stock</span>
            <h3>{lowStockCount}</h3>
          </div>
        </div>

        <div className="product-stat-card">
          <div className="product-stat-icon out">
            <FaWarehouse />
          </div>
          <div>
            <span>Out of Stock</span>
            <h3>{outOfStockCount}</h3>
          </div>
        </div>
      </div>

      <div className="products-toolbar">
        <div className="products-search">
          <FaSearch />
          <input
            type="search"
            placeholder="Search products by name or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="products-stock-filter"
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value)}
        >
          <option value="all">All Stock Status</option>
          <option value="in">In Stock</option>
          <option value="low">Low Stock</option>
          <option value="out">Out of Stock</option>
        </select>
      </div>

      {error && (
        <div className="products-error">
          <FaExclamationTriangle />
          {error}
        </div>
      )}

      {message && (
        <div className="products-success">
          <FaCheckCircle />
          {message}
        </div>
      )}

      {showForm && (
        <div className="product-form-card">
          <div className="product-form-heading">
            <div>
              <span className="products-eyebrow">PRODUCT DETAILS</span>
              <h3>{editingId ? "Edit Product" : "Add New Product"}</h3>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setError("");
              }}
              aria-label="Close product form"
            >
              <FaTimes />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="product-form-grid">
              <div className="product-form-group">
                <label>Product Name</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="product-form-group">
                <label>Category</label>
                <input
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="product-form-group">
                <label>Price</label>
                <input
                  type="number"
                  name="price"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="product-form-group">
                <label>Old Price</label>
                <input
                  type="number"
                  name="oldPrice"
                  min="0"
                  step="0.01"
                  value={form.oldPrice}
                  onChange={handleChange}
                />
              </div>

              <div className="product-form-group">
                <label>Initial Stock Quantity</label>
                <input
                  type="number"
                  name="stock"
                  min="0"
                  step="1"
                  value={form.stock}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="product-form-group">
                <label>Rating</label>
                <input
                  type="number"
                  name="rating"
                  min="0"
                  max="5"
                  step="0.1"
                  value={form.rating}
                  onChange={handleChange}
                />
              </div>

              <div className="product-form-group full-width">
                <label>Main Image URL</label>
                <input
                  type="url"
                  name="image"
                  value={form.image}
                  onChange={handleChange}
                  required
                  placeholder="https://example.com/image.jpg"
                />

                {form.image && (
                  <img
                    src={form.image}
                    alt="Product preview"
                    className="product-image-preview"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src =
                        "https://placehold.co/400x400?text=Invalid+Image";
                    }}
                  />
                )}
              </div>

              <div className="product-form-group full-width">
                <label>AI Image Generation</label>
                <button
                  type="button"
                  className="product-save-button"
                  disabled
                >
                  AI Generation Temporarily Unavailable
                </button>
                <small>
                  Image generation is paused. You can still add images using URLs.
                </small>
              </div>

              <div className="product-form-group full-width">
                <label>Additional Image URLs (one per line)</label>
                <textarea
                  name="images"
                  value={form.images}
                  onChange={handleChange}
                  rows="3"
                  placeholder="https://example.com/image1.jpg"
                />
              </div>

              <div className="product-form-group full-width">
                <label>Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="4"
                  required
                />
              </div>
            </div>

            <div className="product-form-actions">
              <button
                type="button"
                className="product-cancel-button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="product-save-button"
                disabled={saving}
              >
                <FaSave />
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Product"
                    : "Save Product"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="products-list-heading">
        <div>
          <h3>Store Inventory</h3>
          <p>
            Showing {filteredProducts.length} of {products.length} products
          </p>
        </div>
      </div>

      {loading ? (
        <div className="products-loading">Loading products...</div>
      ) : filteredProducts.length === 0 ? (
        <div className="products-empty">
          <FaBox />
          <h3>No products found</h3>
          <p>Try changing your search or stock filter.</p>
        </div>
      ) : (
        <div className="products-table-wrapper">
          <table className="products-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Available Stock</th>
                <th>Status</th>
                <th>Rating</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map((product) => {
                const stockStatus = getStockStatus(product.stock);

                return (
                  <tr key={product.id}>
                    <td>
                      <div className="admin-product-info">
                        <img
                          src={
                            product.image ||
                            "https://placehold.co/400x400?text=No+Image"
                          }
                          alt={product.name}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src =
                              "https://placehold.co/400x400?text=No+Image";
                          }}
                        />

                        <div>
                          <strong>{product.name}</strong>
                          <small>ID: {product.id}</small>
                        </div>
                      </div>
                    </td>

                    <td>{product.category}</td>

                    <td>${Number(product.price).toFixed(2)}</td>

                    <td>
                      <strong className="product-stock-number">
                        {product.stock}
                      </strong>
                    </td>

                    <td>
                      <span className={`product-stock-status ${stockStatus.className}`}>
                        {stockStatus.label}
                      </span>
                    </td>

                    <td>{Number(product.rating).toFixed(1)} / 5</td>

                    <td>
                      <div className="product-action-buttons">
                        <button
                          className="product-stock-button"
                          onClick={() => openStockAdjustment(product)}
                        >
                          <FaBoxes />
                          Stock
                        </button>

                        <button
                          className="product-edit-button"
                          onClick={() => openEditForm(product)}
                        >
                          <FaEdit />
                          Edit
                        </button>

                        <button
                          className="product-delete-button"
                          onClick={() => handleDeactivate(product)}
                        >
                          <FaTrash />
                          Deactivate
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {adjustingProduct && (
        <div className="stock-modal-overlay">
          <div className="stock-modal">
            <div className="stock-modal-heading">
              <div>
                <span className="products-eyebrow">INVENTORY CONTROL</span>
                <h3>Adjust Stock</h3>
              </div>

              <button
                type="button"
                onClick={closeStockAdjustment}
                disabled={adjusting}
                aria-label="Close stock adjustment"
              >
                <FaTimes />
              </button>
            </div>

            <div className="stock-modal-product">
              <img
                src={
                  adjustingProduct.image ||
                  "https://placehold.co/100x100?text=Product"
                }
                alt={adjustingProduct.name}
              />
              <div>
                <strong>{adjustingProduct.name}</strong>
                <span>Product ID: {adjustingProduct.id}</span>
                <span>
                  Current stock: <b>{adjustingProduct.stock} units</b>
                </span>
              </div>
            </div>

            <form onSubmit={handleStockAdjustment}>
              <label>Adjustment Type</label>

              <div className="stock-direction-options">
                <button
                  type="button"
                  className={stockDirection === "add" ? "selected add" : ""}
                  onClick={() => {
                    setStockDirection("add");
                    setError("");
                  }}
                >
                  <FaPlusCircle />
                  Add Stock
                </button>

                <button
                  type="button"
                  className={stockDirection === "remove" ? "selected remove" : ""}
                  onClick={() => {
                    setStockDirection("remove");
                    setError("");
                  }}
                >
                  <FaMinus />
                  Remove Stock
                </button>
              </div>

              <label htmlFor="stock-adjustment-amount">
                Quantity
              </label>

              <input
                id="stock-adjustment-amount"
                type="number"
                min="1"
                step="1"
                value={stockAmount}
                onChange={(e) => setStockAmount(e.target.value)}
                placeholder="Enter quantity"
                required
              />

              {stockDirection === "remove" && (
                <small className="stock-modal-hint">
                  You can remove up to {adjustingProduct.stock} units.
                </small>
              )}

              <div className="stock-modal-actions">
                <button
                  type="button"
                  className="product-cancel-button"
                  onClick={closeStockAdjustment}
                  disabled={adjusting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="product-save-button"
                  disabled={adjusting}
                >
                  {adjusting
                    ? "Updating..."
                    : stockDirection === "add"
                      ? "Add Stock"
                      : "Remove Stock"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminProducts;
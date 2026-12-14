import "../Cart.css";
import { Link } from "react-router-dom";
import {
  FaTrash,
  FaPlus,
  FaMinus,
  FaShoppingBag,
  FaArrowLeft
} from "react-icons/fa";

import { useCart } from "../../context/CartContext";

function Cart() {
  const {
    cartItems,
    removeFromCart,
    updateQuantity,
    clearCart,
    cartTotal
  } = useCart();

  if (cartItems.length === 0) {
    return (
      <main className="cart-page">
        <div className="container empty-cart">
          <FaShoppingBag className="empty-cart-icon" />

          <h1>Your Cart is Empty</h1>

          <p>
            You haven't added any products to your shopping cart yet.
          </p>

          <Link to="/shop" className="continue-shopping-btn">
            <FaArrowLeft /> Continue Shopping
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="cart-page">
      <div className="container">

        <div className="cart-header">
          <div>
            <span>YOUR SHOPPING BAG</span>
            <h1>Shopping Cart</h1>
            <p>
              You have {cartItems.reduce(
                (total, item) => total + item.quantity,
                0
              )} items in your cart.
            </p>
          </div>

          <button
            className="clear-cart-btn"
            onClick={clearCart}
          >
            <FaTrash /> Clear Cart
          </button>
        </div>

        <div className="cart-layout">

          <section className="cart-items">

            {cartItems.map(item => (
              <div className="cart-item" key={item.id}>

                <div className="cart-item-image">
                  <img src={item.image} alt={item.name} />
                </div>

                <div className="cart-item-details">
                  <span>{item.category}</span>

                  <h3>{item.name}</h3>

                  <strong>
                    ${item.price.toFixed(2)}
                  </strong>

                  <div className="cart-quantity">

                    <button
                      onClick={() =>
                        updateQuantity(
                          item.id,
                          item.quantity - 1
                        )
                      }
                      aria-label="Decrease quantity"
                    >
                      <FaMinus />
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() =>
                        updateQuantity(
                          item.id,
                          item.quantity + 1
                        )
                      }
                      aria-label="Increase quantity"
                    >
                      <FaPlus />
                    </button>

                  </div>

                  <p className="cart-item-subtotal">
                    Subtotal: $
                    {(item.price * item.quantity).toFixed(2)}
                  </p>

                  <button
                    className="remove-cart-item"
                    onClick={() => removeFromCart(item.id)}
                  >
                    <FaTrash /> Remove
                  </button>

                </div>

              </div>
            ))}

            <Link to="/shop" className="continue-shopping-link">
              <FaArrowLeft /> Continue Shopping
            </Link>

          </section>

          <aside className="cart-summary">

            <h2>Order Summary</h2>

            <div className="summary-row">
              <span>Subtotal</span>
              <strong>${cartTotal.toFixed(2)}</strong>
            </div>

            <div className="summary-row">
              <span>Shipping</span>
              <strong>Free</strong>
            </div>

            <div className="summary-row">
              <span>Tax</span>
              <strong>Calculated at checkout</strong>
            </div>

            <div className="summary-total">
              <span>Total</span>
              <strong>${cartTotal.toFixed(2)}</strong>
            </div>

            <Link to="/checkout" className="checkout-btn">
  Proceed to Checkout
</Link>

            <p className="secure-checkout">
              Secure shopping experience with Nexa.
            </p>

          </aside>

        </div>
      </div>
    </main>
  );
}

export default Cart;

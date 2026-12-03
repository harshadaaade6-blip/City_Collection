import React from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "./Cart.css";

const Cart = () => {
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartCount,
    cartTotal,
  } = useCart();

  if (cartItems.length === 0) {
    return (
      <div className="cart-page">
        <div className="cart-empty">
          <div className="cart-empty-icon">🛍️</div>
          <h2>Your Cart is Empty</h2>
          <p>Looks like you haven't added anything yet.</p>
          <Link to="/men" className="cart-shop-btn">
            START SHOPPING
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-container">
        <div className="cart-header">
          <div>
            <p className="cart-subtitle">YOUR SHOPPING BAG</p>
            <h1>Shopping Cart</h1>
            <p>{cartCount} item(s) in your cart</p>
          </div>

          <button className="cart-clear-btn" onClick={clearCart}>
            Clear Cart
          </button>
        </div>

        <div className="cart-layout">
          <div className="cart-items">
            {cartItems.map((item) => (
              <div className="cart-item" key={item.cartKey}>
                <img
                  className="cart-item-image"
                  src={item.image || item.imageUrl || ""}
                  alt={item.name}
                />

                <div className="cart-item-details">
                  <h3>{item.name}</h3>
                  <p>{item.category || item.subcategory || "Fashion"}</p>

                  <h4>₹{Number(item.price).toLocaleString("en-IN")}</h4>

                  <div className="cart-quantity">
                    <button
                      onClick={() =>
                        updateQuantity(item.cartKey, item.quantity - 1)
                      }
                      disabled={item.quantity <= 1}
                    >
                      −
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() =>
                        updateQuantity(item.cartKey, item.quantity + 1)
                      }
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="cart-item-actions">
                  <strong>
                    ₹
                    {(Number(item.price) * item.quantity).toLocaleString(
                      "en-IN",
                    )}
                  </strong>

                  <button
                    className="cart-remove-btn"
                    onClick={() => removeFromCart(item.cartKey)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <h2>Order Summary</h2>

            <div className="cart-summary-row">
              <span>Total Items</span>
              <span>{cartCount}</span>
            </div>

            <div className="cart-summary-row">
              <span>Subtotal</span>
              <span>₹{cartTotal.toLocaleString("en-IN")}</span>
            </div>

            <div className="cart-summary-row">
              <span>Delivery</span>
              <span>FREE</span>
            </div>

            <hr />

            <div className="cart-total-row">
              <span>Total</span>
              <strong>₹{cartTotal.toLocaleString("en-IN")}</strong>
            </div>

            <button
              className="cart-checkout-btn"
              onClick={() => alert("Checkout will be added in the next step!")}
            >
              PROCEED TO CHECKOUT
            </button>

            <Link to="/men" className="cart-continue-btn">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;

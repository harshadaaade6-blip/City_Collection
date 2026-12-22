import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "./Cart.css";

const API_URL = "http://localhost:5000";

const Cart = () => {
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartCount,
    cartTotal,
  } = useCart();

  const [paymentMethod, setPaymentMethod] = useState("DEMO_UPI");
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN");

  const handleCheckout = async () => {
    if (!cartItems.length || paymentLoading) return;

    setPaymentLoading(true);
    setErrorMessage("");

    try {
      const items = cartItems.map((item) => {
        const productId = item.id || item._id;

        if (!productId) {
          throw new Error(
            `Product ID is missing for ${item.name}.`
          );
        }

        return {
          productId: String(productId),
          quantity: Number(item.quantity),
        };
      });

      // Create order
      const orderResponse = await fetch(
        `${API_URL}/api/payment/create-order`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ items }),
        }
      );

      const orderData = await orderResponse.json();

      if (!orderResponse.ok || !orderData.success) {
        throw new Error(
          orderData.message || "Unable to create order."
        );
      }

      // Confirm demo payment or COD
      const verifyResponse = await fetch(
        `${API_URL}/api/payment/verify`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            orderId: orderData.orderId,
            paymentMethod,
          }),
        }
      );

      const verifyData = await verifyResponse.json();

      if (!verifyResponse.ok || !verifyData.success) {
        throw new Error(
          verifyData.message || "Unable to confirm order."
        );
      }

      setOrderSuccess({
        orderId: verifyData.orderId,
        paymentMethod,
        amount: orderData.amount,
        message: verifyData.message,
      });

      clearCart();
    } catch (error) {
      console.error("Checkout error:", error);
      setErrorMessage(
        error.message || "Something went wrong during checkout."
      );
    } finally {
      setPaymentLoading(false);
    }
  };

  // ORDER SUCCESS
  if (orderSuccess) {
    return (
      <div className="cart-page">
        <div className="cart-success">
          <div className="cart-success-icon">✓</div>

          <p className="cart-subtitle">CITY COLLECTION</p>

          <h1>Thank you for your order!</h1>

          <p>{orderSuccess.message}</p>

          <div className="cart-order-details">
            <div>
              <span>Order ID</span>
              <strong>{orderSuccess.orderId}</strong>
            </div>

            <div>
              <span>Order Total</span>
              <strong>₹{formatPrice(orderSuccess.amount)}</strong>
            </div>

            <div>
              <span>Payment Method</span>
              <strong>
                {orderSuccess.paymentMethod === "COD"
                  ? "Cash on Delivery"
                  : orderSuccess.paymentMethod === "DEMO_UPI"
                  ? "Demo UPI"
                  : "Demo Card"}
              </strong>
            </div>
          </div>

          {orderSuccess.paymentMethod !== "COD" && (
            <p className="cart-demo-notice">
              This was a simulated payment for project demonstration.
              No real money was transferred.
            </p>
          )}

          <Link to="/user/dashboard" className="cart-shop-btn">
            CONTINUE SHOPPING
          </Link>
        </div>
      </div>
    );
  }

  // EMPTY CART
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

          <button
            className="cart-clear-btn"
            onClick={clearCart}
            disabled={paymentLoading}
          >
            Clear Cart
          </button>
        </div>

        <div className="cart-layout">

          <div className="cart-items">
            {cartItems.map((item) => (
              <div className="cart-item" key={item.cartKey}>
                <img
                  className="cart-item-image"
                  src={
                    item.image?.startsWith("/uploads")
                      ? `${API_URL}${item.image}`
                      : item.image || item.imageUrl || ""
                  }
                  alt={item.name}
                />

                <div className="cart-item-details">
                  <h3>{item.name}</h3>

                  <p>
                    {item.category || item.subcategory || "Fashion"}
                  </p>

                  <h4>₹{formatPrice(item.price)}</h4>

                  <div className="cart-quantity">
                    <button
                      onClick={() =>
                        updateQuantity(
                          item.cartKey,
                          item.quantity - 1
                        )
                      }
                      disabled={
                        item.quantity <= 1 || paymentLoading
                      }
                    >
                      −
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() =>
                        updateQuantity(
                          item.cartKey,
                          item.quantity + 1
                        )
                      }
                      disabled={paymentLoading}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="cart-item-actions">
                  <strong>
                    ₹
                    {formatPrice(
                      Number(item.price) * item.quantity
                    )}
                  </strong>

                  <button
                    className="cart-remove-btn"
                    onClick={() => removeFromCart(item.cartKey)}
                    disabled={paymentLoading}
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
              <span>₹{formatPrice(cartTotal)}</span>
            </div>

            <div className="cart-summary-row">
              <span>Delivery</span>
              <span>FREE</span>
            </div>

            <hr />

            <div className="cart-total-row">
              <span>Total</span>
              <strong>₹{formatPrice(cartTotal)}</strong>
            </div>

            <div className="cart-payment">
              <h3>Choose Payment Method</h3>

              <label className="payment-option">
                <input
                  type="radio"
                  name="payment"
                  value="DEMO_UPI"
                  checked={paymentMethod === "DEMO_UPI"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  disabled={paymentLoading}
                />
                <span>
                  <strong>UPI</strong>
                  <small>Demo payment only</small>
                </span>
              </label>

              <label className="payment-option">
                <input
                  type="radio"
                  name="payment"
                  value="DEMO_CARD"
                  checked={paymentMethod === "DEMO_CARD"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  disabled={paymentLoading}
                />
                <span>
                  <strong>Credit / Debit Card</strong>
                  <small>Demo payment only</small>
                </span>
              </label>

              <label className="payment-option">
                <input
                  type="radio"
                  name="payment"
                  value="COD"
                  checked={paymentMethod === "COD"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  disabled={paymentLoading}
                />
                <span>
                  <strong>Cash on Delivery</strong>
                  <small>Pay when your order is delivered</small>
                </span>
              </label>

              <p className="cart-demo-notice">
                UPI and card options simulate payment for your project.
                Do not enter real payment details.
              </p>
            </div>

            {errorMessage && (
              <p className="cart-error">{errorMessage}</p>
            )}

            <button
              className="cart-checkout-btn"
              onClick={handleCheckout}
              disabled={paymentLoading}
            >
              {paymentLoading
                ? "PROCESSING..."
                : "PLACE ORDER"}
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
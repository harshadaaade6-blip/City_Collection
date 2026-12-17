
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "./Cart.css";

const API_URL = "http://localhost:5000";

// Load Razorpay Checkout
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");

    script.src = "https://checkout.razorpay.com/v1/checkout.js";

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

const Cart = () => {
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartCount,
    cartTotal,
  } = useCart();

  const [paymentLoading, setPaymentLoading] = useState(false);

  // Start Razorpay Payment
  const handleCheckout = async () => {
    if (cartItems.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    if (paymentLoading) return;

    setPaymentLoading(true);

    try {
      // Check Product IDs
      const items = cartItems.map((item) => {
        const productId = item.id || item._id;

        if (!productId) {
          throw new Error(
            `Product ID missing for ${item.name}`
          );
        }

        return {
          productId: String(productId),
          quantity: Number(item.quantity),
        };
      });

      // Load Razorpay Checkout
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error(
          "Unable to load Razorpay Checkout."
        );
      }

      // Create Order on Backend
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

      if (!orderResponse.ok) {
        throw new Error(
          orderData.message ||
          "Unable to create payment order"
        );
      }

      // Razorpay Configuration
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,

        name: "City Collection",
        description: "Fashion Shopping Payment",

        order_id: orderData.orderId,

        theme: {
          color: "#302820",
        },

        // Payment Success Handler
        handler: async function (response) {
          try {
            // Verify Payment on Backend
            const verifyResponse = await fetch(
              `${API_URL}/api/payment/verify`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  razorpay_order_id:
                    response.razorpay_order_id,

                  razorpay_payment_id:
                    response.razorpay_payment_id,

                  razorpay_signature:
                    response.razorpay_signature,
                }),
              }
            );

            const verifyData = await verifyResponse.json();

            if (
              !verifyResponse.ok ||
              !verifyData.success
            ) {
              throw new Error(
                verifyData.message ||
                "Payment verification failed"
              );
            }

            // Clear Cart After Successful Verification
            clearCart();

            setPaymentLoading(false);

            alert(
              "Payment successful! Thank you for shopping with City Collection."
            );

          } catch (error) {
            console.error(
              "Verification error:",
              error
            );

            setPaymentLoading(false);

            alert(
              "Payment was submitted, but verification could not be completed. Please contact support and do not pay again until the payment status is checked."
            );
          }
        },

        // Payment Popup Closed
        modal: {
          ondismiss: function () {
            setPaymentLoading(false);
          },
        },
      };

      // Initialize Razorpay
      const razorpay = new window.Razorpay(options);

      // Payment Failed Handler
      razorpay.on(
        "payment.failed",
        function (response) {
          console.error(
            "Payment failed:",
            response.error
          );

          alert(
            response.error.description ||
            "Payment failed. Please try again."
          );

          setPaymentLoading(false);
        }
      );

      // Open Razorpay Payment Window
      razorpay.open();

    } catch (error) {
      console.error(
        "Checkout error:",
        error
      );

      alert(
        error.message ||
        "Unable to start checkout."
      );

      setPaymentLoading(false);
    }
  };

  // Empty Cart
  if (cartItems.length === 0) {
    return (
      <div className="cart-page">
        <div className="cart-empty">

          <div className="cart-empty-icon">
            🛍️
          </div>

          <h2>Your Cart is Empty</h2>

          <p>
            Looks like you haven't added anything yet.
          </p>

          <Link
            to="/men"
            className="cart-shop-btn"
          >
            START SHOPPING
          </Link>

        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-container">

        {/* Cart Header */}
        <div className="cart-header">

          <div>
            <p className="cart-subtitle">
              YOUR SHOPPING BAG
            </p>

            <h1>Shopping Cart</h1>

            <p>
              {cartCount} item(s) in your cart
            </p>
          </div>

          <button
            className="cart-clear-btn"
            onClick={clearCart}
            disabled={paymentLoading}
          >
            Clear Cart
          </button>

        </div>

        {/* Cart Layout */}
        <div className="cart-layout">

          {/* Cart Items */}
          <div className="cart-items">

            {cartItems.map((item) => (
              <div
                className="cart-item"
                key={item.cartKey}
              >

                <img
                  className="cart-item-image"
                  src={item.image || item.imageUrl || ""}
                  alt={item.name}
                />

                <div className="cart-item-details">

                  <h3>{item.name}</h3>

                  <p>
                    {item.category ||
                      item.subcategory ||
                      "Fashion"}
                  </p>

                  <h4>
                    ₹
                    {Number(item.price).toLocaleString(
                      "en-IN"
                    )}
                  </h4>

                  {/* Quantity Controls */}
                  <div className="cart-quantity">

                    <button
                      onClick={() =>
                        updateQuantity(
                          item.cartKey,
                          item.quantity - 1
                        )
                      }
                      disabled={
                        item.quantity <= 1 ||
                        paymentLoading
                      }
                    >
                      −
                    </button>

                    <span>
                      {item.quantity}
                    </span>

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

                {/* Item Actions */}
                <div className="cart-item-actions">

                  <strong>
                    ₹
                    {(
                      Number(item.price) *
                      item.quantity
                    ).toLocaleString("en-IN")}
                  </strong>

                  <button
                    className="cart-remove-btn"
                    onClick={() =>
                      removeFromCart(item.cartKey)
                    }
                    disabled={paymentLoading}
                  >
                    Remove
                  </button>

                </div>

              </div>
            ))}

          </div>

          {/* Order Summary */}
          <div className="cart-summary">

            <h2>Order Summary</h2>

            <div className="cart-summary-row">
              <span>Total Items</span>
              <span>{cartCount}</span>
            </div>

            <div className="cart-summary-row">
              <span>Subtotal</span>

              <span>
                ₹
                {cartTotal.toLocaleString("en-IN")}
              </span>
            </div>

            <div className="cart-summary-row">
              <span>Delivery</span>
              <span>FREE</span>
            </div>

            <hr />

            <div className="cart-total-row">

              <span>Total</span>

              <strong>
                ₹
                {cartTotal.toLocaleString("en-IN")}
              </strong>

            </div>

            {/* Checkout Button */}
            <button
              className="cart-checkout-btn"
              onClick={handleCheckout}
              disabled={paymentLoading}
            >
              {paymentLoading
                ? "PLEASE WAIT..."
                : "PROCEED TO CHECKOUT"}
            </button>

            <Link
              to="/men"
              className="cart-continue-btn"
            >
              Continue Shopping
            </Link>

          </div>

        </div>
      </div>
    </div>
  );
};

export default Cart;

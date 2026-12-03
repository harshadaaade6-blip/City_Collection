import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "./ProductDetails.css";

const ProductDetails = () => {
  const location = useLocation();
  const product = location.state?.product;

  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  if (!product) {
    return (
      <div className="product-not-found">
        <h2>Product not found</h2>
        <p>Please select a product from our collection.</p>
        <Link to="/men">Back to Shopping</Link>
      </div>
    );
  }

  const image = product.image || product.imageUrl || "";
  const price = Number(product.price || 0);

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }

    setAdded(true);
  };

  return (
    <div className="product-details-page">
      <div className="product-details-container">
        <Link to="/men" className="product-back">
          ← Continue Shopping
        </Link>

        <div className="product-details-content">
          <div className="product-details-image">
            <img src={image} alt={product.name} />
          </div>

          <div className="product-details-info">
            <p className="product-details-label">CITY COLLECTION</p>

            <h1>{product.name}</h1>

            <p className="product-details-category">
              {product.category || product.subcategory || "Fashion"}
            </p>

            <h2>₹{price.toLocaleString("en-IN")}</h2>

            <div className="product-details-divider"></div>

            <h3>Product Description</h3>

            <p className="product-description">
              {product.description ||
                "Discover comfort and style with this City Collection essential. Designed to make your everyday look special."}
            </p>

            <p className="product-stock">
              {product.stock !== undefined
                ? `Available stock: ${product.stock}`
                : "Available"}
            </p>

            <div className="product-quantity">
              <span>Quantity</span>

              <div className="product-quantity-controls">
                <button onClick={() => setQuantity((q) => Math.max(1, q - 1))}>
                  −
                </button>

                <span>{quantity}</span>

                <button onClick={() => setQuantity((q) => q + 1)}>+</button>
              </div>
            </div>

            <button className="product-add-cart" onClick={handleAddToCart}>
              {added ? "ADDED TO CART ✓" : "ADD TO CART"}
            </button>

            <Link to="/cart" className="product-view-cart">
              VIEW SHOPPING CART →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;

import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "./ProductDetails.css";
import { useLayoutEffect } from "react";

const ProductDetails = () => {
  const location = useLocation();
  useLayoutEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [location.pathname, location.key]);
  const navigate = useNavigate();

  const product = location.state?.product;
  const previousPage = location.state?.from || "/men";

  const { addToCart } = useCart();

  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [allProducts, setAllProducts] = useState([]);

  const mainCategory = previousPage.replace("/", "").toLowerCase();

  // Fetch all backend products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/products");

        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await response.json();

        setAllProducts(Array.isArray(data) ? data : data.products || []);
      } catch (error) {
        console.error("Related products error:", error);
      }
    };

    fetchProducts();
  }, []);

  if (!product) {
    return (
      <div className="product-not-found">
        <h2>Product not found</h2>
        <p>Please select a product from our collection.</p>
        <Link to={previousPage}>Back to Shopping</Link>
      </div>
    );
  }

  const price = Number(product.price || 0);

  // Convert backend image paths into complete URLs
  const getProductImage = (item) => {
    const image = item.image || item.imageUrl || "";

    if (!image) return "";

    return image.startsWith("http") ? image : `http://localhost:5000${image}`;
  };

  // Get other products from the same main category
  const relatedProducts = allProducts
    .filter((item) => {
      const itemCategory = (
        item.category ||
        item.mainCategory ||
        item.gender ||
        ""
      ).toLowerCase();

      const currentId = String(product._id || product.id);
      const itemId = String(item._id || item.id);

      return itemCategory === mainCategory && itemId !== currentId;
    })
    .slice(0, 4);

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }

    setAdded(true);
  };

  const handleRelatedProduct = (item) => {
    navigate(`/product/${item._id || item.id}`, {
      state: {
        product: item,
        from: previousPage,
      },
    });

    window.scrollTo(0, 0);
    setQuantity(1);
    setAdded(false);
  };

  return (
    <div className="product-details-page">
      <div className="product-details-container">
        {/* CONTINUE SHOPPING */}
        <Link to={previousPage} className="product-back">
          ← Continue Shopping
        </Link>

        {/* PRODUCT DETAILS */}
        <div className="product-details-content">
          <div className="product-details-image">
            <img src={getProductImage(product)} alt={product.name} />
          </div>

          <div className="product-details-info">
            <p className="product-details-label">CITY COLLECTION</p>

            <h1>{product.name}</h1>

            <p className="product-details-category">
              {product.subcategory || product.category || "Fashion"}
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

        {/* YOU MAY ALSO LIKE */}
        <section className="related-products">
          <div className="related-heading">
            <p className="product-details-label">EXPLORE MORE</p>

            <h2>You May Also Like</h2>

            <p>Discover more styles from our collection.</p>
          </div>

          {relatedProducts.length > 0 ? (
            <div className="related-products-grid">
              {relatedProducts.map((item) => (
                <div className="related-product-card" key={item._id || item.id}>
                  <div
                    className="related-product-image"
                    onClick={() => handleRelatedProduct(item)}
                  >
                    <img src={getProductImage(item)} alt={item.name} />
                  </div>

                  <div className="related-product-info">
                    <h3 onClick={() => handleRelatedProduct(item)}>
                      {item.name}
                    </h3>

                    <p>₹{Number(item.price || 0).toLocaleString("en-IN")}</p>

                    <button onClick={() => addToCart(item)}>ADD TO CART</button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="related-empty">More products coming soon!</p>
          )}
        </section>
      </div>
    </div>
  );
};

export default ProductDetails;

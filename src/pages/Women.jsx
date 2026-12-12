
import React, { useState, useEffect } from "react";
import { useCart } from "../context/CartContext";
import { Link, useNavigate } from "react-router-dom";
import womenProducts from "../data/womenProducts";
import { useWishlist } from "../hooks/useWishlist";
import WishlistToast from "../components/WishlistButton";
import "./Women.css";

const Women = () => {
  const [backendProducts, setBackendProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");

  const { cartCount, addToCart } = useCart();
  const navigate = useNavigate();

  const { wishlistIds, busyIds, toast, toggleWishlist } = useWishlist();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/products");
        if (!response.ok) throw new Error("Failed to fetch products");

        const data = await response.json();
        const products = Array.isArray(data) ? data : data.products || [];

        const collection = products
          .filter(
            (product) =>
              product.category?.trim().toLowerCase() === "women"
          )
          .map((product) => {
            const image = product.image || product.imageUrl || "";

            return {
              ...product,
              mainCategory: "Women",
              category: product.subcategory || "Other",
              image: image.startsWith("http")
                ? image
                : image
                  ? `http://localhost:5000${image}`
                  : "",
              tag: product.tag || "",
            };
          });

        setBackendProducts(collection);
      } catch (error) {
        console.error("Women products error:", error);
      }
    };

    fetchProducts();
  }, []);

  const allProducts = [...backendProducts, ...womenProducts];

  const categories = [
    "All",
    "Tops",
    "Dresses",
    "Jeans",
    "Bottoms",
    "Outerwear",
    "Other",
  ];

  const filteredProducts =
    selectedCategory === "All"
      ? allProducts
      : allProducts.filter(
          (product) => product.category === selectedCategory
        );

  return (
    <div className="women-page">

      <section className="women-hero">
        <div className="women-hero-content">
          <p>THE CITY COLLECTION</p>
          <h1>WOMEN'S FASHION</h1>
          <p>Style, elegance and confidence in every look.</p>
          <a href="#women-products" className="women-hero-btn">
            SHOP NOW →
          </a>
        </div>
      </section>

      <section className="women-collection container" id="women-products">

        <div className="women-heading">
          <div>
            <p className="women-subtitle">FIND YOUR STYLE</p>
            <h2>Women's Collection</h2>
            <p className="women-description">
              From everyday essentials to statement outfits.
            </p>
          </div>

          <Link to="/cart" className="women-cart-counter">
            🛍️ Cart ({cartCount})
          </Link>
        </div>

        <div className="women-filters">
          {categories.map((category) => (
            <button
              key={category}
              className={`women-filter-btn ${
                selectedCategory === category ? "active" : ""
              }`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="women-product-grid">
          {filteredProducts.map((product) => {
            const productId = product._id || product.id;
            const id = String(productId);

            return (
              <div className="women-product-card" key={id}>

                <div className="women-product-image">

                  <Link
                    to={`/product/${productId}`}
                    state={{ product, from: "/women" }}
                    className="product-image-link"
                  >
                    <img src={product.image} alt={product.name} />
                  </Link>

                  <button
                    type="button"
                    className={`women-wishlist-btn ${
                      wishlistIds.has(id) ? "active" : ""
                    }`}
                    onClick={() =>
                      toggleWishlist(productId, () => navigate("/user/login"))
                    }
                    disabled={busyIds.has(id)}
                    aria-label="Toggle wishlist"
                  >
                    {wishlistIds.has(id) ? "♥" : "♡"}
                  </button>

                  {product.tag && (
                    <span className="women-product-tag">
                      {product.tag}
                    </span>
                  )}

                  <button
                    className="women-add-btn"
                    onClick={() => addToCart(product)}
                  >
                    ADD TO CART +
                  </button>
                </div>

                <div className="women-product-info">
                  <p className="women-product-category">
                    {product.category}
                  </p>

                  <Link
                    to={`/product/${productId}`}
                    state={{ product, from: "/women" }}
                    className="product-name-link"
                  >
                    <h3>{product.name}</h3>
                  </Link>

                  <p className="women-product-price">
                    ₹{Number(product.price).toLocaleString("en-IN")}
                  </p>
                </div>

              </div>
            );
          })}
        </div>

        {filteredProducts.length === 0 && (
          <p className="women-no-products">
            No products found.
          </p>
        )}

      </section>

      <section className="women-promo">
        <h2>Discover Your Own Style.</h2>
        <p>Fashion is an expression of you.</p>
        <a href="#women-products">EXPLORE COLLECTION →</a>
      </section>

      <WishlistToast toast={toast} />

    </div>
  );
};

export default Women;

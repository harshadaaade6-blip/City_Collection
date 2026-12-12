
import React, { useState, useEffect } from "react";
import { useCart } from "../context/CartContext";
import { Link, useNavigate } from "react-router-dom";
import kidsProducts from "../data/kidsProducts";
import { useWishlist } from "../hooks/useWishlist";
import WishlistToast from "../components/WishlistButton";
import "./Kids.css";

const Kids = () => {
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
              product.category?.trim().toLowerCase() === "kids"
          )
          .map((product) => {
            const image = product.image || product.imageUrl || "";

            return {
              ...product,
              mainCategory: "Kids",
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
        console.error("Kids products error:", error);
      }
    };

    fetchProducts();
  }, []);

  const allProducts = [...backendProducts, ...kidsProducts];

  const categories = [
    "All",
    "T-Shirts",
    "Shirts",
    "Jeans",
    "Trousers",
    "Jackets",
    "Other",
  ];

  const filteredProducts =
    selectedCategory === "All"
      ? allProducts
      : allProducts.filter(
          (product) => product.category === selectedCategory
        );

  return (
    <div className="Kids-page">

      <section className="Kids-hero">
        <div className="Kids-hero-content">
          <p>THE CITY COLLECTION</p>
          <h1>KIDS' FASHION</h1>
          <p>Everyday essentials. Extraordinary style.</p>
          <a href="#Kids-products" className="Kids-hero-btn">
            SHOP NOW →
          </a>
        </div>
      </section>

      <section className="Kids-collection container" id="Kids-products">

        <div className="Kids-heading">
          <div>
            <p className="Kids-subtitle">FIND YOUR LOOK</p>
            <h2>Kids' Collection</h2>
            <p className="Kids-description">
              Discover styles made for your everyday wardrobe.
            </p>
          </div>

          <div className="Kids-cart-counter">
            🛍️ Cart ({cartCount})
          </div>
        </div>

        <div className="Kids-filters">
          {categories.map((category) => (
            <button
              key={category}
              className={`filter-btn ${
                selectedCategory === category ? "active" : ""
              }`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="Kids-product-grid">
          {filteredProducts.map((product) => {
            const productId = product._id || product.id;
            const id = String(productId);

            return (
              <div className="Kids-product-card" key={id}>

                <div className="Kids-product-image">
                  <Link
                    to={`/product/${productId}`}
                    state={{ product, from: "/kids" }}
                    className="product-image-link"
                  >
                    <img src={product.image} alt={product.name} />
                  </Link>

                  <button
                    type="button"
                    className={`Kids-wishlist-btn ${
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
                    <span className="Kids-product-tag">
                      {product.tag}
                    </span>
                  )}

                  <button
                    className="Kids-add-btn"
                    onClick={() => addToCart(product)}
                  >
                    ADD TO CART +
                  </button>
                </div>

                <div className="Kids-product-info">
                  <p className="Kids-product-category">
                    {product.category}
                  </p>

                  <Link
                    to={`/product/${productId}`}
                    state={{ product, from: "/kids" }}
                    className="product-name-link"
                  >
                    <h3>{product.name}</h3>
                  </Link>

                  <p className="Kids-product-price">
                    ₹{Number(product.price).toLocaleString("en-IN")}
                  </p>
                </div>

              </div>
            );
          })}
        </div>

        {filteredProducts.length === 0 && (
          <p className="no-products">No products found.</p>
        )}

      </section>

      <section className="Kids-promo">
        <h2>Upgrade Your Everyday.</h2>
        <p>Good style starts with the right essentials.</p>
        <a href="#Kids-products">EXPLORE COLLECTION →</a>
      </section>

      <WishlistToast toast={toast} />

    </div>
  );
};

export default Kids;

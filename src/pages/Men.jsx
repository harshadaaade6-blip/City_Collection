
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import menProducts from "../data/menProducts";
import { useWishlist } from "../hooks/useWishlist";
import WishlistToast from "../components/WishlistButton";
import "./Men.css";

const API_URL = "http://localhost:5000/api/products";

const Men = () => {
  const [backendProducts, setBackendProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");

  const { cartCount, addToCart } = useCart();
  const navigate = useNavigate();

  const { wishlistIds, busyIds, toast, toggleWishlist } = useWishlist();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Failed to fetch products");

        const data = await response.json();

        const products = Array.isArray(data)
          ? data
          : data.products || [];

        const menItems = products
          .filter(
            (product) =>
              product.category?.trim().toLowerCase() === "men"
          )
          .map((product) => ({
            ...product,
            mainCategory: "Men",
            category: product.subcategory || "Other",
            image: product.image?.startsWith("http")
              ? product.image
              : product.image
                ? `http://localhost:5000${product.image}`
                : "",
            tag: product.tag || "",
          }));

        setBackendProducts(menItems);
      } catch (error) {
        console.error("Error fetching men's products:", error);
      }
    };

    fetchProducts();
  }, []);

  const allProducts = [...backendProducts, ...menProducts];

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
    <div className="men-page">

      <section className="men-hero">
        <div className="men-hero-content">
          <p>THE CITY COLLECTION</p>
          <h1>Men's Style</h1>
          <p>
            Discover timeless essentials and modern
            styles designed for every day.
          </p>
          <a href="#men-collection" className="men-hero-btn">
            EXPLORE COLLECTION
          </a>
        </div>
      </section>

      <section className="men-collection" id="men-collection">

        <div className="men-heading">
          <div>
            <p className="men-subtitle">CURATED FOR YOU</p>
            <h2>Men's Collection</h2>
            <p className="men-description">
              Find your style. Make your statement.
            </p>
          </div>

          <Link to="/cart" className="men-cart-counter">
            Cart ({cartCount})
          </Link>
        </div>

        <div className="men-filters">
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

        <div className="men-product-grid">
          {filteredProducts.map((product) => {
            const productId = product._id || product.id;
            const id = String(productId);

            return (
              <div className="men-product-card" key={id}>

                <div className="men-product-image">

                  <Link
                    to={`/product/${productId}`}
                    state={{ product, from: "/men" }}
                    className="product-image-link"
                  >
                    <img src={product.image} alt={product.name} />
                  </Link>

                  <button
                    type="button"
                    className={`men-wishlist-btn ${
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
                    <span className="men-product-tag">
                      {product.tag}
                    </span>
                  )}

                  <button
                    className="men-add-btn"
                    onClick={() => addToCart(product)}
                  >
                    ADD TO CART
                  </button>

                </div>

                <div className="men-product-info">

                  <p className="men-product-category">
                    {product.category}
                  </p>

                  <Link
                    to={`/product/${productId}`}
                    state={{ product, from: "/men" }}
                    className="product-name-link"
                  >
                    <h3>{product.name}</h3>
                  </Link>

                  <p className="men-product-price">
                    ₹{Number(product.price).toLocaleString("en-IN")}
                  </p>

                </div>
              </div>
            );
          })}
        </div>

        {filteredProducts.length === 0 && (
          <p className="no-products">
            No products found in this category.
          </p>
        )}

      </section>

      <section className="men-promo">
        <h2>Style That Speaks.</h2>
        <p>
          Upgrade your wardrobe with the latest from City Collection.
        </p>
        <a href="#men-collection">
          SHOP THE COLLECTION
        </a>
      </section>

      <WishlistToast toast={toast} />

    </div>
  );
};

export default Men;

import React, { useState, useEffect } from "react";
import { useCart } from "../context/CartContext";
import { Link } from "react-router-dom";
import "./Men.css";
const products = [
  {
    id: 1,
    name: "Classic White T-Shirt",
    price: 799,
    category: "T-Shirts",
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=700&q=80",
    tag: "BESTSELLER",
  },
  {
    id: 2,
    name: "Casual Denim Jacket",
    price: 1999,
    category: "Jackets",
    image:
      "https://i5.walmartimages.com/seo/LZLER-Casual-Jean-Jacket-for-Men-Ripped-Sports-Denim-Jacket_0799aa83-e35d-40ff-b3e2-726ea0d4954e.11ff1ba184b2dfbe3bf77f49073a7404.jpeg",
    tag: "NEW",
  },
  {
    id: 3,
    name: "Everyday Blue Jeans",
    price: 1499,
    category: "Jeans",
    image:
      "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=700&q=80",
    tag: "",
  },
  {
    id: 4,
    name: "Oversized Black Tee",
    price: 999,
    category: "T-Shirts",
    image: "https://m.media-amazon.com/images/I/61bmh1Cd2xL._SY445_.jpg",
    tag: "TRENDING",
  },
  {
    id: 5,
    name: "Smart Casual Shirt",
    price: 1299,
    category: "Shirts",
    image:
      "https://cahoot.in/cdn/shop/files/SS26_CSMSSRT3437_1.jpg?v=1776077831&width=720&quality=65",
    tag: "NEW",
  },
  {
    id: 6,
    name: "Relaxed Fit Trousers",
    price: 1599,
    category: "Trousers",
    image:
      "https://assets.myntassets.com/w_200,q_50,,dpr_3,fl_progressive,f_webp/assets/images/2025/DECEMBER/17/VRi69DH2_34c1939a1b364fb6a96cf75380a99445.jpg",
    tag: "",
  },
  {
    id: 7,
    name: "Urban Streetwear Hoodie",
    price: 1799,
    category: "Jackets",
    image: "https://m.media-amazon.com/images/I/81uLnx0EOPL._AC_UY350_.jpg",
    tag: "POPULAR",
  },
  {
    id: 8,
    name: "Premium Casual Shirt",
    price: 1499,
    category: "Shirts",
    image: "https://m.media-amazon.com/images/I/71ALT3W5qHL._AC_UY1100_.jpg",
    tag: "",
  },
];

const Men = () => {
  const [backendProducts, setBackendProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const { cartCount, addToCart } = useCart();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/products");
        if (!response.ok) throw new Error("Failed to fetch products");

        const data = await response.json();

        const collection = data
          .filter((product) => product.category?.trim().toLowerCase() === "men")
          .map((product) => ({
            ...product,
            category: product.subcategory || "Other",
            image: (product.image || product.imageUrl)?.startsWith("http")
              ? product.image || product.imageUrl
              : product.image || product.imageUrl
                ? `http://localhost:5000${product.image || product.imageUrl}`
                : "",
            tag: product.tag || "",
          }));

        setBackendProducts(collection);
      } catch (error) {
        console.error("Men products error:", error);
      }
    };

    fetchProducts();
  }, []);

  const allProducts = [...backendProducts, ...products];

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
      : allProducts.filter((product) => product.category === selectedCategory);

  return (
    <div className="men-page">
      <section className="men-hero">
        <div className="men-hero-content">
          <p>THE CITY COLLECTION</p>
          <h1>MEN'S FASHION</h1>
          <p>Everyday essentials. Extraordinary style.</p>
          <a href="#men-products" className="men-hero-btn">
            SHOP NOW →
          </a>
        </div>
      </section>

      <section className="men-collection container" id="men-products">
        <div className="men-heading">
          <div>
            <p className="men-subtitle">FIND YOUR LOOK</p>
            <h2>Men's Collection</h2>
            <p className="men-description">
              Discover styles made for your everyday wardrobe.
            </p>
          </div>
          <div className="men-cart-counter">🛍️ Cart ({cartCount})</div>
        </div>

        <div className="men-filters">
          {categories.map((category) => (
            <button
              key={category}
              className={`filter-btn ${selectedCategory === category ? "active" : ""}`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="men-product-grid">
          {filteredProducts.map((product) => (
            <div
              className="men-product-card"
              key={product._id || `${product.id}-${product.name}`}
            >
              <div className="men-product-image">
                <Link
                  to={`/product/${product._id || product.id}`}
                  state={{ product, from: "/men" }}
                  className="product-name-link"
                >
                  <img src={product.image} alt={product.name} />
                </Link>
                {product.tag && (
                  <span className="men-product-tag">{product.tag}</span>
                )}

                <button
                  className="men-add-btn"
                  onClick={() => addToCart(product)}
                >
                  ADD TO CART +
                </button>
              </div>

              <div className="men-product-info">
                <p className="men-product-category">{product.category}</p>
                <Link
                  to={`/product/${product._id || product.id}`}
                  state={{ product, from: "/men" }}
                  className="product-image-link"
                >
                  <h3>{product.name}</h3>
                </Link>{" "}
                <p className="men-product-price">
                  ₹{Number(product.price).toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <p className="no-products">No products found.</p>
        )}
      </section>

      <section className="men-promo">
        <h2>Upgrade Your Everyday.</h2>
        <p>Good style starts with the right essentials.</p>
        <a href="#men-products">EXPLORE COLLECTION →</a>
      </section>
    </div>
  );
};

export default Men;

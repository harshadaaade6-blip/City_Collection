import React, { useState, useEffect } from "react";
import { useCart } from "../context/CartContext";
import { Link } from "react-router-dom";
import "./Women.css";

const products = [
  {
    id: 1,
    name: "Elegant Summer Dress",
    price: 1899,
    category: "Dresses",
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQaTCP0Vo3O3CoogLl2-SKTICXg9N5AMBVJKWrDXxaCtGrUlUSK2meugUGy&s=10",
    tag: "NEW",
  },
  {
    id: 2,
    name: "Classic White Shirt",
    price: 1299,
    category: "Tops",
    image:
      "https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?auto=format&fit=crop&w=700&q=80",
    tag: "BESTSELLER",
  },
  {
    id: 3,
    name: "Everyday Denim Jeans",
    price: 1599,
    category: "Jeans",
    image:
      "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=700&q=80",
    tag: "",
  },
  {
    id: 4,
    name: "Floral Summer Top",
    price: 999,
    category: "Tops",
    image:
      "https://images.unsplash.com/photo-1551232864-3f0890e580d9?auto=format&fit=crop&w=700&q=80",
    tag: "TRENDING",
  },
  {
    id: 5,
    name: "Minimal Midi Dress",
    price: 2199,
    category: "Dresses",
    image:
      "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=700&q=80",
    tag: "NEW",
  },
  {
    id: 6,
    name: "Casual Wide Leg Pants",
    price: 1499,
    category: "Bottoms",
    image:
      "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=700&q=80",
    tag: "",
  },
  {
    id: 7,
    name: "Chic Blazer",
    price: 2499,
    category: "Outerwear",
    image:
      "https://images.unsplash.com/photo-1591369822096-ffd140ec948f?auto=format&fit=crop&w=700&q=80",
    tag: "POPULAR",
  },
  {
    id: 8,
    name: "Stylish Everyday Outfit",
    price: 1799,
    category: "Tops",
    image:
      "https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?auto=format&fit=crop&w=700&q=80",
    tag: "",
  },
];

const Women = () => {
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
          .filter(
            (product) => product.category?.trim().toLowerCase() === "women",
          )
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
        console.error("Women products error:", error);
      }
    };

    fetchProducts();
  }, []);

  const allProducts = [...backendProducts, ...products];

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
      : allProducts.filter((product) => product.category === selectedCategory);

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
          <div className="women-cart-counter">🛍️ Cart ({cartCount})</div>
        </div>

        <div className="women-filters">
          {categories.map((category) => (
            <button
              key={category}
              className={`women-filter-btn ${selectedCategory === category ? "active" : ""}`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="women-product-grid">
          {filteredProducts.map((product) => (
            <div
              className="women-product-card"
              key={product._id || `${product.id}-${product.name}`}
            >
              <div className="women-product-image">
                <Link
                  to={`/product/${product._id || product.id}`}
                  state={{ product, from: "/women" }}
                  className="product-name-link"
                >
                  <img src={product.image} alt={product.name} />
                </Link>{" "}
                {product.tag && (
                  <span className="women-product-tag">{product.tag}</span>
                )}
                <button
                  className="women-add-btn"
                  onClick={() => addToCart(product)}
                >
                  ADD TO CART +
                </button>
              </div>

              <div className="women-product-info">
                <p className="women-product-category">{product.category}</p>
                <Link
                  to={`/product/${product._id || product.id}`}
                  state={{ product, from: "/women" }}
                  className="product-name-link"
                >
                  <h3>{product.name}</h3>
                </Link>{" "}
                <p className="women-product-price">
                  ₹{Number(product.price).toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <p className="women-no-products">No products found.</p>
        )}
      </section>

      <section className="women-promo">
        <h2>Discover Your Own Style.</h2>
        <p>Fashion is an expression of you.</p>
        <a href="#women-products">EXPLORE COLLECTION →</a>
      </section>
    </div>
  );
};

export default Women;

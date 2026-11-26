import React from "react";
import { useState } from "react";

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
      "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=700&q=80",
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
    image:
      "https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=700&q=80",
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
      "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=700&q=80",
    tag: "",
  },
  {
    id: 7,
    name: "Urban Streetwear Hoodie",
    price: 1799,
    category: "Jackets",
    image:
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=700&q=80",
    tag: "POPULAR",
  },
  {
    id: 8,
    name: "Premium Casual Shirt",
    price: 1499,
    category: "Shirts",
    image:
      "https://images.unsplash.com/photo-1603252110481-7ba873bf42ab?auto=format&fit=crop&w=700&q=80",
    tag: "",
  },
];

const Men = () => {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [cartCount, setCartCount] = useState(0);

  const categories = [
    "All",
    "T-Shirts",
    "Shirts",
    "Jeans",
    "Trousers",
    "Jackets",
  ];

  const filteredProducts =
    selectedCategory === "All"
      ? products
      : products.filter((product) => product.category === selectedCategory);

  return (
    <div className="men-page">
      {/* MEN HERO */}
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

      {/* COLLECTION HEADER */}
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

        {/* CATEGORY FILTERS */}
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

        {/* PRODUCT GRID */}
        <div className="men-product-grid">
          {filteredProducts.map((product) => (
            <div className="men-product-card" key={product.id}>
              <div className="men-product-image">
                <img src={product.image} alt={product.name} />

                {product.tag && (
                  <span className="men-product-tag">{product.tag}</span>
                )}

                <button
                  className="men-add-btn"
                  onClick={() => setCartCount((count) => count + 1)}
                >
                  ADD TO CART +
                </button>
              </div>

              <div className="men-product-info">
                <p className="men-product-category">{product.category}</p>

                <h3>{product.name}</h3>

                <p className="men-product-price">
                  ₹{product.price.toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <p className="no-products">No products found.</p>
        )}
      </section>

      {/* BOTTOM PROMO */}
      <section className="men-promo">
        <h2>Upgrade Your Everyday.</h2>
        <p>Good style starts with the right essentials.</p>
        <a href="#men-products">EXPLORE COLLECTION →</a>
      </section>
    </div>
  );
};

export default Men;

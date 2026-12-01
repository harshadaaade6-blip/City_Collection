import React from "react";
import { useState, useEffect } from "react";

const products = [
  {
    id: 1,
    name: "Classic White T-Shirt",
    price: 799,
    category: "T-Shirts",
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ8b3nXC732zdx0Gl5liPYS6VXX7oV1dYrp5SG_1OGFQ0lh8VbcAPlMb58&s=10",
    tag: "BESTSELLER",
  },
  {
    id: 2,
    name: "Casual Denim Jacket",
    price: 1999,
    category: "Jackets",
    image: "https://m.media-amazon.com/images/I/81TiEqzEpNL._AC_UY1100_.jpg",
    tag: "NEW",
  },
  {
    id: 3,
    name: "Everyday Blue Jeans",
    price: 1499,
    category: "Jeans",
    image:
      "https://assets.myntassets.com/h_1440,q_75,w_1080/v1/assets/images/2026/JULY/15/UmywJaqu_1cf18baf41644db39578a11f48c14d08.jpg",
    tag: "BESTSELLER",
  },
  {
    id: 4,
    name: "Oversized Black Tee",
    price: 999,
    category: "T-Shirts",
    image:
      "https://images.meesho.com/images/products/993382144/gkjh5_512.webp?width=512",
    tag: "TRENDING",
  },
  {
    id: 5,
    name: "Smart Casual Shirt",
    price: 1299,
    category: "Shirts",
    image:
      "https://www.bloomup.in/cdn/shop/files/BUB-9524PISTAGREE_2_428381d0-c387-4342-ae41-424161b5dbf6.png?v=1782473778&width=1086",
    tag: "NEW",
  },
  {
    id: 6,
    name: "Relaxed Fit Trousers",
    price: 1599,
    category: "Trousers",
    image: "https://m.media-amazon.com/images/I/81qvvjrvIcL._AC_UY1100_.jpg",
    tag: "NEW",
  },
  {
    id: 7,
    name: "Urban Streetwear Hoodie",
    price: 1799,
    category: "Jackets",
    image: "https://m.media-amazon.com/images/I/71UbBj48CbL._AC_UY1100_.jpg",
    tag: "POPULAR",
  },
  {
    id: 8,
    name: "Premium Casual Shirt",
    price: 1499,
    category: "Shirts",
    image:
      "https://images.meesho.com/images/products/939665575/zufyl_512.webp?width=512",
    tag: "",
  },
];

const Kids = () => {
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

  const allProducts = [...products, ...backendProducts];

  const filteredProducts =
    selectedCategory === "All"
      ? allProducts
      : allProducts.filter((product) => product.category === selectedCategory);
      
  return (
    <div className="Kids-page">
      {/* Kids HERO */}
      <section className="Kids-hero">
        <div className="Kids-hero-content">
          <p>THE CITY COLLECTION</p>
          <h1>Kids'S FASHION</h1>
          <p>Everyday essentials. Extraordinary style.</p>
          <a href="#Kids-products" className="Kids-hero-btn">
            SHOP NOW →
          </a>
        </div>
      </section>

      {/* COLLECTION HEADER */}
      <section className="Kids-collection container" id="Kids-products">
        <div className="Kids-heading">
          <div>
            <p className="Kids-subtitle">FIND YOUR LOOK</p>
            <h2>Kids's Collection</h2>
            <p className="Kids-description">
              Discover styles made for your everyday wardrobe.
            </p>
          </div>

          <div className="Kids-cart-counter">🛍️ Cart ({cartCount})</div>
        </div>

        {/* CATEGORY FILTERS */}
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

        {/* PRODUCT GRID */}
        <div className="Kids-product-grid">
          {filteredProducts.map((product) => (
            <div className="Kids-product-card" key={product.id}>
              <div className="Kids-product-image">
                <img src={product.image} alt={product.name} />

                {product.tag && (
                  <span className="Kids-product-tag">{product.tag}</span>
                )}

                <button
                  className="Kids-add-btn"
                  onClick={() => setCartCount((count) => count + 1)}
                >
                  ADD TO CART +
                </button>
              </div>

              <div className="Kids-product-info">
                <p className="Kids-product-category">{product.category}</p>

                <h3>{product.name}</h3>

                <p className="Kids-product-price">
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
      <section className="Kids-promo">
        <h2>Upgrade Your Everyday.</h2>
        <p>Good style starts with the right essentials.</p>
        <a href="#Kids-products">EXPLORE COLLECTION →</a>
      </section>
    </div>
  );
};

export default Kids;

import React from "react";

const Home = () => {
  const categories = [
    {
      name: "Men",
      image:
        "https://cms.platform.next/cms2/content/v3/assets/blt9c9c23f853325239/bltf2cd2851bf8196d7/6a61eb880251b57f9245deb2/HolidayShopOverview_4x5-poster.jpg",
      link: "#men",
    },
    {
      name: "Women",
      image:
        "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=700&q=80",
      link: "#women",
    },
    {
      name: "Kids",
      image:
        "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=700&q=80",
      link: "#kids",
    },
  ];

  const products = [
    {
      name: "Classic Oversized Shirt",
      price: "₹1,299",
      image:
        "https://img.tatacliq.com/images/i31/437Wx649H/MP000000031252509_437Wx649H_202605231654441.jpeg",
      tag: "NEW",
    },
    {
      name: "Everyday Denim",
      price: "₹1,899",
      image:
        "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=600&q=80",
      tag: "BESTSELLER",
    },
    {
      name: "Casual Summer Outfit",
      price: "₹1,499",
      image:
        "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80",
      tag: "TRENDING",
    },
    {
      name: "Minimal Streetwear",
      price: "₹1,699",
      image:
        "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=600&q=80",
      tag: "NEW",
    },
  ];

  return (
    <div className="home-page">
      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="hero-content">
          <p className="hero-subtitle">THE NEW SEASON COLLECTION</p>

          <h1>
            Style that
            <br />
            speaks <span>you.</span>
          </h1>

          <p className="hero-description">
            Discover timeless fashion for every mood, every moment and every
            generation.
          </p>

          <a href="#categories" className="hero-btn">
            SHOP COLLECTION →
          </a>
        </div>
      </section>

      {/* CATEGORY SECTION */}
      <section className="category-section container" id="categories">
        <div className="section-heading">
          <p className="section-subtitle">FIND YOUR STYLE</p>
          <h2>Shop by Category</h2>
        </div>

        <div className="category-grid">
          {categories.map((category) => (
            <a
              href={category.link}
              className="category-card"
              key={category.name}
            >
              <img src={category.image} alt={category.name} />

              <div className="category-overlay">
                <h3>{category.name}</h3>
                <span>EXPLORE →</span>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* NEW ARRIVALS */}
      <section className="products-section container" id="new-arrivals">
        <div className="section-heading">
          <p className="section-subtitle">JUST DROPPED</p>
          <h2>New Arrivals</h2>
          <p className="heading-description">
            Fresh styles. New vibes. Your next favourite outfit.
          </p>
        </div>

        <div className="product-grid">
          {products.map((product, index) => (
            <div className="product-card" key={index}>
              <div className="product-image">
                <img src={product.image} alt={product.name} />

                <span className="product-tag">{product.tag}</span>

                <button className="quick-add">+ QUICK ADD</button>
              </div>

              <div className="product-info">
                <h4>{product.name}</h4>
                <p>{product.price}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="view-all-wrapper">
          <a href="#shop" className="view-all-btn">
            VIEW ALL PRODUCTS
          </a>
        </div>
      </section>

      {/* PROMO SECTION */}
      <section className="promo-section">
        <div className="promo-content">
          <p>YOUR STYLE. YOUR STORY.</p>
          <h2>
            Wear what
            <br />
            makes you feel good.
          </h2>
          <a href="#categories" className="promo-btn">
            EXPLORE NOW →
          </a>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="home-footer">
        <h3>CITY COLLECTION</h3>
        <p>Fashion for every generation.</p>
        <p className="footer-copy">
          © 2026 City Collection. All rights reserved.
        </p>
      </footer>
    </div>
  );
};

export default Home;

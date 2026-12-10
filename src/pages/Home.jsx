
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Home.css";

const API_URL = "http://localhost:5000/api/products";

// ALL 9 COLLECTIONS
const categories = [
  {
    name: "Men",
    image: "https://images.unsplash.com/photo-1516826957135-700dedea698c?w=700",
    link: "/men",
    description: "Everyday style, elevated.",
  },
  {
    name: "Women",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=700",
    link: "/women",
    description: "Find your own fashion.",
  },
  {
    name: "Kids",
    image: "https://images.unsplash.com/photo-1503919005314-30d93d07d823?w=700",
    link: "/kids",
    description: "Little looks, big style.",
  },
  {
    name: "Perfumes",
    image: "https://images.unsplash.com/photo-1541643600914-78b084683601?w=700",
    link: "/category/perfumes",
    description: "Fragrances that leave an impression.",
  },
  {
    name: "Beauty & Skincare",
    image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700",
    link: "/category/beauty-skincare",
    description: "Your everyday beauty essentials.",
  },
  {
    name: "Accessories",
    image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=700",
    link: "/category/accessories",
    description: "The little details matter.",
  },
  {
    name: "Bags & Wallets",
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=700",
    link: "/category/bags-wallets",
    description: "Carry your style everywhere.",
  },
  {
    name: "Footwear",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700",
    link: "/category/footwear",
    description: "Step into your next favourite.",
  },
  {
    name: "Lifestyle & Home",
    image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=700",
    link: "/category/lifestyle-home",
    description: "Make every space feel special.",
  },
];

const Home = () => {
  const [products, setProducts] = useState([]);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  // FETCH PRODUCTS
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Could not fetch products");
        }

        const data = await response.json();

        const productList = Array.isArray(data)
          ? data
          : data.products || [];

        const formattedProducts = productList.map((product) => {
          const image = product.image || product.imageUrl || "";

          return {
            ...product,
            image: image.startsWith("http")
              ? image
              : image
                ? `http://localhost:5000${image}`
                : "",
          };
        });

        setProducts(formattedProducts);
      } catch (error) {
        console.error("Home page product error:", error);
      }
    };

    fetchProducts();
  }, []);

  // NEW ARRIVALS AND FEATURED PRODUCTS
  const newArrivals = [...products].slice(-4).reverse();
  const bestSellers = [...products].slice(0, 4);

  // NEWSLETTER
  const handleSubscribe = (e) => {
    e.preventDefault();

    if (!email.trim()) return;

    setSubscribed(true);
    setEmail("");
  };

  return (
    <div className="home-page">

      {/* HERO SECTION */}
      <section className="home-hero">
        <div className="hero-content">
          <p className="hero-small-title">STYLE THAT SPEAKS</p>

          <h1>
            Discover Your
            <br />
            Own Style.
          </h1>

          <p className="hero-description">
            Explore fashion, beauty and lifestyle essentials
            that bring comfort, confidence and style into your
            everyday life.
          </p>

          <Link to="/men" className="hero-button">
            SHOP COLLECTION →
          </Link>
        </div>
      </section>

      {/* CATEGORY SECTION */}
      <section className="home-categories section-padding">

        <div className="section-heading">
          <p>EXPLORE OUR COLLECTION</p>
          <h2>Shop By Category</h2>
          <span>
            From fashion to lifestyle, find something special for every style.
          </span>
        </div>

        <div className="category-grid">
          {categories.map((category) => (
            <Link
              to={category.link}
              className="category-card"
              key={category.name}
            >
              <img
                src={category.image}
                alt={category.name}
                loading="lazy"
              />

              <div className="category-overlay">
                <h3>{category.name}</h3>
                <p>{category.description}</p>
                <span>EXPLORE →</span>
              </div>
            </Link>
          ))}
        </div>

      </section>

      {/* NEW ARRIVALS */}
      <section
        className="home-products section-padding"
        id="new-arrivals"
      >

        <div className="section-heading">
          <p>JUST ARRIVED</p>
          <h2>New Arrivals</h2>
          <span>
            Discover the latest additions to our collection.
          </span>
        </div>

        {newArrivals.length > 0 ? (
          <div className="home-product-grid">

            {newArrivals.map((product) => (
              <Link
                to={`/product/${product._id || product.id}`}
                state={{ product }}
                className="home-product-card"
                key={product._id || product.id || product.name}
              >

                <div className="home-product-image">

                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                    />
                  ) : (
                    <div className="home-no-image">
                      No Image
                    </div>
                  )}

                  <span className="new-tag">NEW</span>

                </div>

                <div className="home-product-info">
                  <h3>{product.name}</h3>

                  <p>
                    ₹{Number(product.price || 0).toLocaleString("en-IN")}
                  </p>
                </div>

              </Link>
            ))}

          </div>
        ) : (
          <p className="home-empty-message">
            New products will appear here soon.
          </p>
        )}

        <div className="section-button">
          <Link to="/category/perfumes">
            EXPLORE COLLECTIONS →
          </Link>
        </div>

      </section>

      {/* SPECIAL OFFER */}
      <section className="home-offer">
        <div className="offer-content">

          <p>THE CITY COLLECTION EDIT</p>

          <h2>Style More. Live More.</h2>

          <span>
            Fashion, fragrances, beauty and lifestyle.
            Everything you love, in one place.
          </span>

          <Link to="/category/beauty-skincare">
            EXPLORE NOW →
          </Link>

        </div>
      </section>

      {/* FEATURED COLLECTION */}
      <section className="home-products section-padding">

        <div className="section-heading">
          <p>OUR FAVOURITES</p>
          <h2>Featured Collection</h2>
          <span>
            Some styles worth checking out.
          </span>
        </div>

        {bestSellers.length > 0 ? (
          <div className="home-product-grid">

            {bestSellers.map((product) => (
              <Link
                to={`/product/${product._id || product.id}`}
                state={{ product }}
                className="home-product-card"
                key={product._id || product.id || product.name}
              >

                <div className="home-product-image">

                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                    />
                  ) : (
                    <div className="home-no-image">
                      No Image
                    </div>
                  )}

                </div>

                <div className="home-product-info">
                  <h3>{product.name}</h3>

                  <p>
                    ₹{Number(product.price || 0).toLocaleString("en-IN")}
                  </p>
                </div>

              </Link>
            ))}

          </div>
        ) : (
          <p className="home-empty-message">
            Featured products will appear here soon.
          </p>
        )}

      </section>

      {/* WHY CHOOSE US */}
      <section className="home-benefits section-padding">

        <div className="section-heading">
          <p>THE CITY PROMISE</p>
          <h2>Why Choose Us?</h2>
        </div>

        <div className="benefit-grid">

          <div className="benefit-card">
            <span>✦</span>
            <h3>Quality Products</h3>
            <p>
              Carefully selected products for everyday living.
            </p>
          </div>

          <div className="benefit-card">
            <span>♡</span>
            <h3>Made For Everyone</h3>
            <p>
              Collections for men, women, kids and more.
            </p>
          </div>

          <div className="benefit-card">
            <span>↗</span>
            <h3>Easy Shopping</h3>
            <p>
              A simple and convenient shopping experience.
            </p>
          </div>

          <div className="benefit-card">
            <span>✓</span>
            <h3>Customer First</h3>
            <p>
              Your shopping experience matters to us.
            </p>
          </div>

        </div>

      </section>

      {/* NEWSLETTER */}
      <section className="home-newsletter">

        <p>STAY IN THE LOOP</p>

        <h2>A Little More Style In Your Inbox.</h2>

        <span>
          Subscribe for updates about new collections and offers.
        </span>

        <form onSubmit={handleSubscribe}>

          <input
            type="email"
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button type="submit">
            SUBSCRIBE
          </button>

        </form>

        {subscribed && (
          <p className="subscribe-success">
            Thank you for subscribing!
          </p>
        )}

      </section>

      {/* FOOTER */}
      <footer className="home-footer">

        <div className="footer-grid">

          <div className="footer-about">

            <h2>
              CITY <span>COLLECTION</span>
            </h2>

            <p>
              Discover fashion, beauty and lifestyle
              essentials for every day and every mood.
            </p>

          </div>

          {/* QUICK LINKS */}
          <div>

            <h3>QUICK LINKS</h3>

            <Link to="/">Home</Link>
            <Link to="/about">About Us</Link>
            <Link to="/men">Men</Link>
            <Link to="/women">Women</Link>
            <Link to="/kids">Kids</Link>

          </div>

          {/* SHOPPING */}
          <div>

            <h3>EXPLORE MORE</h3>

            <Link to="/category/perfumes">Perfumes</Link>
            <Link to="/category/beauty-skincare">Beauty & Skincare</Link>
            <Link to="/category/accessories">Accessories</Link>
            <Link to="/category/bags-wallets">Bags & Wallets</Link>
            <Link to="/category/footwear">Footwear</Link>
            <Link to="/category/lifestyle-home">Lifestyle & Home</Link>

          </div>

          {/* CONTACT */}
          <div>

            <h3>CONTACT</h3>

            <p>Email: citycollection@example.com</p>
            <p>Online Lifestyle Store</p>
            <p>Follow us for updates.</p>

            <Link to="/cart">Shopping Cart</Link>
            <Link to="/seller/login">Seller Login</Link>

          </div>

        </div>

        <div className="footer-bottom">

          <p>
            © {new Date().getFullYear()} City Collection.
            All Rights Reserved.
          </p>

        </div>

      </footer>

    </div>
  );
};

export default Home;

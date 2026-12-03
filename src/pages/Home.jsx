import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Home.css";

const API_URL = "http://localhost:5000/api/products";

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
];

const Home = () => {
  const [products, setProducts] = useState([]);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Could not fetch products");
        }

        const data = await response.json();
        const productList = Array.isArray(data) ? data : data.products || [];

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

  const newArrivals = [...products].slice(-4).reverse();
  const bestSellers = [...products].slice(0, 4);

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
            Explore fashion that brings comfort, confidence and style into your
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
          <span>Find something special for every style.</span>
        </div>

        <div className="category-grid">
          {categories.map((category) => (
            <Link
              to={category.link}
              className="category-card"
              key={category.name}
            >
              <img src={category.image} alt={category.name} />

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
      <section className="home-products section-padding" id="new-arrivals">
        {" "}
        <div className="section-heading">
          <p>JUST ARRIVED</p>
          <h2>New Arrivals</h2>
          <span>Discover the latest additions to our collection.</span>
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
                    <img src={product.image} alt={product.name} />
                  ) : (
                    <div className="home-no-image">No Image</div>
                  )}
                  <span className="new-tag">NEW</span>
                </div>

                <div className="home-product-info">
                  <h3>{product.name}</h3>
                  <p>₹{Number(product.price || 0).toLocaleString("en-IN")}</p>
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
          <Link to="/men">VIEW COLLECTION →</Link>
        </div>
      </section>

      {/* SPECIAL OFFER */}
      <section className="home-offer">
        <div className="offer-content">
          <p>THE CITY COLLECTION EDIT</p>
          <h2>Style More. Spend Smart.</h2>
          <span>
            Explore our collection and find your next favourite outfit.
          </span>
          <Link to="/women">EXPLORE NOW →</Link>
        </div>
      </section>

      {/* BEST SELLERS */}
      <section className="home-products section-padding">
        <div className="section-heading">
          <p>OUR FAVOURITES</p>
          <h2>Featured Collection</h2>
          <span>Some styles worth checking out.</span>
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
                    <img src={product.image} alt={product.name} />
                  ) : (
                    <div className="home-no-image">No Image</div>
                  )}
                </div>

                <div className="home-product-info">
                  <h3>{product.name}</h3>
                  <p>₹{Number(product.price || 0).toLocaleString("en-IN")}</p>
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
            <h3>Quality Fashion</h3>
            <p>Fashionable finds for everyday comfort.</p>
          </div>

          <div className="benefit-card">
            <span>♡</span>
            <h3>Made For Everyone</h3>
            <p>Styles for men, women and kids.</p>
          </div>

          <div className="benefit-card">
            <span>↗</span>
            <h3>Easy Shopping</h3>
            <p>A simple and convenient shopping experience.</p>
          </div>

          <div className="benefit-card">
            <span>✓</span>
            <h3>Customer First</h3>
            <p>Your shopping experience matters to us.</p>
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="home-newsletter">
        <p>STAY IN THE LOOP</p>
        <h2>A Little More Style In Your Inbox.</h2>
        <span>Subscribe for updates about new collections and offers.</span>

        <form onSubmit={handleSubscribe}>
          <input
            type="email"
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button type="submit">SUBSCRIBE</button>
        </form>

        {subscribed && (
          <p className="subscribe-success">Thank you for subscribing!</p>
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
              Discover fashion for every day, every mood and every member of the
              family.
            </p>
          </div>

          <div>
            <h3>QUICK LINKS</h3>
            <Link to="/">Home</Link>
            <Link to="/about">About Us</Link>
            <Link to="/men">Men</Link>
            <Link to="/women">Women</Link>
            <Link to="/kids">Kids</Link>
          </div>

          <div>
            <h3>SHOPPING</h3>
            <Link to="/cart">Shopping Cart</Link>
            <Link to="/men">New Collection</Link>
            <Link to="/seller/login">Seller</Link>
          </div>

          <div>
            <h3>CONTACT</h3>
            <p>Email: citycollection@example.com</p>
            <p>Online Fashion Store</p>
            <p>Follow us for updates.</p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} City Collection. All Rights Reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Home;

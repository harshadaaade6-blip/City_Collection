
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import menProducts from "../data/menProducts";
import womenProducts from "../data/womenProducts";
import "./UserDashboard.css";

const UserDashboard = () => {
  const navigate = useNavigate();
  const [backendProducts, setBackendProducts] = useState([]);

  const customer = JSON.parse(
    localStorage.getItem("customerData") || "{}"
  );

  const name = customer.name || "Customer";
  const initials = name.charAt(0).toUpperCase();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/products"
        );

        if (!response.ok) throw new Error("Product fetch failed");

        const data = await response.json();

        setBackendProducts(
          Array.isArray(data) ? data : data.products || []
        );
      } catch (error) {
        console.error("Dashboard error:", error);
      }
    };

    fetchProducts();
  }, []);

  const getImageUrl = (product) => {
    const image = product?.image || product?.imageUrl || "";

    if (!image) return "";

    return image.startsWith("http")
      ? image
      : `http://localhost:5000${image.startsWith("/") ? "" : "/"}${image}`;
  };

  const getCollectionImage = (category, localProducts = []) => {
    const backendProduct = backendProducts.find(
      (product) =>
        product.category?.trim().toLowerCase() === category
        && getImageUrl(product)
    );

    const localProduct = localProducts.find(
      (product) => getImageUrl(product)
    );

    return (
      getImageUrl(backendProduct) ||
      getImageUrl(localProduct)
    );
  };

  const handleLogout = () => {
    localStorage.removeItem("customerToken");
    localStorage.removeItem("customerName");
    localStorage.removeItem("customerData");
    navigate("/user/login");
  };

  const collections = [
    {
      number: "01",
      title: "The Men's Edit",
      subtitle: "Fits that do the talking.",
      link: "/men",
      image: getCollectionImage("men", menProducts),
      className: "men-collection",
      label: "THE GUYS' CORNER"
    },
    {
      number: "02",
      title: "The Women's Edit",
      subtitle: "Main character energy.",
      link: "/women",
      image: getCollectionImage("women", womenProducts),
      className: "women-collection",
      label: "THE GIRLS' CORNER"
    },
    {
      number: "03",
      title: "Little Ones",
      subtitle: "Little fits, big personality.",
      link: "/kids",
      image: getCollectionImage("kids"),
      className: "kids-collection",
      label: "MINI STYLE"
    },
    {
      number: "04",
      title: "The Fragrance Edit",
      subtitle: "Leave a little impression.",
      link: "/perfumes",
      image: getCollectionImage("perfumes"),
      className: "perfume-collection",
      label: "THE SCENT STUDIO"
    }
  ];

  return (
    <div className="customer-dashboard">

      {/* TOP BAR */}
      <section className="dashboard-top">
        <div>
          <span className="dashboard-eyebrow">
            YOUR LITTLE CORNER OF THE INTERNET ✧
          </span>

          <h1>Hey, {name.split(" ")[0]}!</h1>

          <p>Welcome to your City Collection era.</p>
        </div>

        <div className="dashboard-top-actions">
          <div className="dashboard-avatar">
            {initials}
          </div>

          <button
            onClick={handleLogout}
            className="dashboard-logout"
          >
            SIGN OUT ↗
          </button>
        </div>
      </section>

      {/* HERO */}
      <section className="dashboard-hero">
        <div className="hero-decoration">✧</div>

        <div className="dashboard-hero-content">
          <span className="hero-tag">
            CITY COLLECTION / THE MEMBER CLUB
          </span>

          <h2>
            Your style.
            <br />
            Your rules.
            <br />
            <span>Your kind of vibe.</span>
          </h2>

          <p>
            Your account, your favourites, your shopping space.
            Everything you love, all in one place.
          </p>

          <Link to="/men" className="hero-shop-button">
            LET'S FIND YOUR NEXT FAVOURITE <span>↗</span>
          </Link>
        </div>

        <div className="dashboard-hero-side">
          <span>GOOD TASTE CLUB</span>
          <div className="hero-side-star">✧</div>
          <p>EST. WITH LOVE</p>
          <strong>CITY<br />COLLECTION.</strong>
        </div>

        <span className="hero-bottom-note">
          NO RULES. JUST STYLE.
        </span>
      </section>

      {/* ACCOUNT */}
      <section className="dashboard-overview">

        <div className="dashboard-section-heading">
          <div>
            <span className="dashboard-eyebrow">
              YOUR SPACE
            </span>
            <h2>The essentials.</h2>
          </div>

          <span className="dashboard-section-note">
            EVERYTHING IN ONE PLACE ✧
          </span>
        </div>

        <div className="dashboard-shortcuts">

          <Link to="/user/profile" className="shortcut-card">
            <div className="shortcut-top">
              <span className="shortcut-icon">✧ 01</span>
              <span className="shortcut-arrow">↗</span>
            </div>

            <div>
              <h3>Your Profile</h3>
              <p>Your details, your account, your space.</p>
            </div>

            <span className="shortcut-link">TAKE A LOOK →</span>
          </Link>

          <Link to="/cart" className="shortcut-card">
            <div className="shortcut-top">
              <span className="shortcut-icon">✧ 02</span>
              <span className="shortcut-arrow">↗</span>
            </div>

            <div>
              <h3>Your Shopping Bag</h3>
              <p>Those things you've got your eye on.</p>
            </div>

            <span className="shortcut-link">OPEN BAG →</span>
          </Link>

          <div className="shortcut-card shortcut-disabled">
            <div className="shortcut-top">
              <span className="shortcut-icon">✧ 03</span>
              <span className="shortcut-status">
                COMING SOON
              </span>
            </div>

            <div>
              <h3>Your Orders</h3>
              <p>Your shopping history, all organised.</p>
            </div>

            <span className="shortcut-link">
              COMING SOON
            </span>
          </div>

        </div>
      </section>

      {/* COLLECTIONS */}
      <section className="dashboard-collections">

        <div className="dashboard-section-heading">
          <div>
            <span className="dashboard-eyebrow">
              YOUR NEXT OBSESSION STARTS HERE
            </span>
            <h2>Pick your vibe.</h2>
          </div>

          <span className="dashboard-section-note">
            FOUR WORLDS. ONE COLLECTION.
          </span>
        </div>

        <div className="collection-grid">

          {collections.map((collection) => (
            <Link
              to={collection.link}
              className={`collection-card ${collection.className}`}
              key={collection.number}
            >
              {collection.image && (
                <img
                  src={collection.image}
                  alt={collection.title}
                  className="collection-image"
                  loading="lazy"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              )}

              <div className="collection-overlay">
                <div className="collection-card-top">
                  <span>{collection.label}</span>
                  <span>/{collection.number}</span>
                </div>

                <div className="collection-card-bottom">
                  <h3>{collection.title}</h3>
                  <p>{collection.subtitle}</p>
                  <strong>EXPLORE THE EDIT ↗</strong>
                </div>
              </div>
            </Link>
          ))}

        </div>
      </section>

      {/* BRAND MESSAGE */}
      <section className="dashboard-bottom">
        <div className="bottom-sticker">✧</div>

        <span className="dashboard-eyebrow">
          A LITTLE REMINDER FROM US
        </span>

        <h2>
          Wear what feels like <span>you.</span>
        </h2>

        <p>
          Trends come and go. Your style is yours to keep.
        </p>

        <Link to="/" className="dashboard-home-link">
          BACK TO THE STORE ↗
        </Link>
      </section>

    </div>
  );
};

export default UserDashboard;

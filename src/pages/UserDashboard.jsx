
import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import menProducts from "../data/menProducts";
import womenProducts from "../data/womenProducts";
import kidsProducts from "../data/kidsProducts";

import { useCart } from "../context/CartContext";

import {
  getRecommendationActivity,
  trackCategoryView,
} from "../utils/recommendationActivity";

import "./UserDashboard.css";

const API_URL = "http://localhost:5000";

const collections = [
  {
    title: "Women",
    subtitle: "Explore the latest styles",
    link: "/women",
    category: "Women",
    image: "women",
    className: "women",
  },
  {
    title: "Men",
    subtitle: "Everyday looks, upgraded",
    link: "/men",
    category: "Men",
    image: "men",
    className: "men",
  },
  {
    title: "Kids",
    subtitle: "Cute little discoveries",
    link: "/kids",
    category: "Kids",
    image: "kids",
    className: "kids",
  },
  {
    title: "Perfumes",
    subtitle: "Find your signature scent",
    link: "/category/perfumes",
    category: "Perfumes",
    image: "perfumes",
    className: "perfumes",
  },
];

const UserDashboard = () => {
  const navigate = useNavigate();
  const { cartItems = [] } = useCart();

  const [backendProducts, setBackendProducts] = useState([]);
  const [activity, setActivity] = useState(getRecommendationActivity);
  const [search, setSearch] = useState("");

  const customer = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("customerData") || "{}");
    } catch {
      return {};
    }
  }, []);

  const name = customer.name || "Customer";
  const firstName = name.split(" ")[0];

  // FETCH BACKEND PRODUCTS
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(`${API_URL}/api/products`);

        if (!response.ok) {
          throw new Error("Product fetch failed");
        }

        const data = await response.json();

        setBackendProducts(
          Array.isArray(data) ? data : data.products || []
        );
      } catch (error) {
        console.error("Dashboard product error:", error);
      }
    };

    fetchProducts();
  }, []);

  // UPDATE RECOMMENDATION ACTIVITY
  useEffect(() => {
    const updateActivity = () => {
      setActivity(getRecommendationActivity());
    };

    window.addEventListener("storage", updateActivity);
    window.addEventListener("city-activity-updated", updateActivity);

    return () => {
      window.removeEventListener("storage", updateActivity);
      window.removeEventListener("city-activity-updated", updateActivity);
    };
  }, []);

  // PRODUCT IMAGE URL
  const getImageUrl = (product) => {
    const image = product?.image || product?.imageUrl || "";

    if (!image) return "";

    return image.startsWith("http")
      ? image
      : `${API_URL}${image.startsWith("/") ? "" : "/"}${image}`;
  };

  // COMBINE LOCAL AND BACKEND PRODUCTS
  const allProducts = useMemo(() => {
    const combined = [
      ...(Array.isArray(menProducts) ? menProducts : []),
      ...(Array.isArray(womenProducts) ? womenProducts : []),
      ...(Array.isArray(kidsProducts) ? kidsProducts : []),
      ...backendProducts,
    ];

    const unique = new Map();

    combined.forEach((product) => {
      const id = String(product.id || product._id || "");

      if (!id || unique.has(id)) return;

      unique.set(id, {
        ...product,
        id,
        image: getImageUrl(product),
      });
    });

    return Array.from(unique.values()).filter(
      (product) => Number(product.price) > 0
    );
  }, [backendProducts]);

  // GET CATEGORY IMAGES
  const getCollectionImage = (category) => {
    const matchingProduct = allProducts.find((product) => {
      const productCategory = String(
        product.mainCategory || product.category || ""
      ).toLowerCase();

      return (
        productCategory.includes(category.toLowerCase()) &&
        product.image
      );
    });

    return matchingProduct?.image || "";
  };

  // PERSONALIZED RECOMMENDATION
  const recommendedProduct = useMemo(() => {
    if (!allProducts.length) return null;

    const scores = {};

    const addScore = (category, score) => {
      if (!category) return;

      const key = String(category).trim().toLowerCase();

      scores[key] = (scores[key] || 0) + score;
    };

    activity.views?.forEach((item, index) => {
      addScore(item.category, Math.max(1, 6 - index));
    });

    activity.categories?.forEach((item, index) => {
      addScore(item.category, Math.max(1, 4 - index));
    });

    activity.cartAdds?.forEach((item, index) => {
      addScore(item.category, Math.max(2, 8 - index));
    });

    cartItems.forEach((item) => {
      addScore(item.mainCategory || item.category, 5);
    });

    const excludedIds = new Set([
      ...(activity.views || [])
        .slice(0, 2)
        .map((item) => String(item.id)),

      ...cartItems.map((item) => String(item.id || item._id)),
    ]);

    const candidates = allProducts.filter(
      (product) =>
        product.id &&
        !excludedIds.has(String(product.id)) &&
        product.image
    );

    if (!candidates.length) {
      return allProducts.find((product) => product.image) || null;
    }

    const scored = candidates.map((product) => {
      const mainCategory = String(
        product.mainCategory || ""
      ).toLowerCase();

      const category = String(
        product.category || ""
      ).toLowerCase();

      return {
        product,
        score:
          (scores[mainCategory] || 0) * 3 +
          (scores[category] || 0),
      };
    });

    scored.sort((a, b) => b.score - a.score);

    return scored[0]?.product || candidates[0];
  }, [allProducts, activity, cartItems]);

  // SEARCH PRODUCTS
  const filteredProducts = useMemo(() => {
    if (!search.trim()) return allProducts;

    const query = search.toLowerCase();

    return allProducts.filter((product) => {
      const searchableText = [
        product.name,
        product.title,
        product.category,
        product.mainCategory,
        product.description,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(query);
    });
  }, [allProducts, search]);

  const trendingProducts = allProducts.slice(0, 8);
  const featuredProducts = filteredProducts.slice(0, 12);

  // OPEN PRODUCT
  const openProduct = (product) => {
    navigate(`/product/${product.id || product._id}`, {
      state: {
        product,
        from: "/user/dashboard",
      },
    });
  };

  // TRACK COLLECTION VISITS
  const handleCollectionClick = (category) => {
    trackCategoryView(category);
    setActivity(getRecommendationActivity());
  };

  // PRODUCT CARD
  const ProductCard = ({ product }) => (
    <article
      className="store-product-card"
      onClick={() => openProduct(product)}
    >
      <div className="store-product-image">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name || product.title || "Product"}
            loading="lazy"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
        ) : (
          <div className="store-image-placeholder">✧</div>
        )}

        <span className="store-product-badge">TRENDING</span>

        <button
          className="store-quick-view"
          onClick={(event) => {
            event.stopPropagation();
            openProduct(product);
          }}
        >
          View product
        </button>
      </div>

      <div className="store-product-info">
        <p className="store-product-category">
          {product.mainCategory || product.category || "City Collection"}
        </p>

        <h3>{product.name || product.title || "Product"}</h3>

        <div className="store-product-price">
          <strong>
            ₹{Number(product.price).toLocaleString("en-IN")}
          </strong>
        </div>
      </div>
    </article>
  );

  return (
    <div className="city-store">

      {/* WELCOME STRIP */}
      <div className="store-welcome">
        <span>
          WELCOME TO CITY COLLECTION, {firstName.toUpperCase()}!
        </span>

        <span>DISCOVER YOUR NEXT FAVOURITE ✧</span>
      </div>

      {/* HERO BANNER */}
      <section className="store-hero">
        <div className="store-hero-content">
          <span className="store-hero-label">
            THE CITY COLLECTION EDIT
          </span>

          <h1>
            Find your
            <br />
            <em>everyday favourite.</em>
          </h1>

          <p>
            Discover styles, little details and things you'll love.
            Your next favourite is waiting here.
          </p>

          <Link to="/women" className="store-hero-button">
            EXPLORE COLLECTION <span>↗</span>
          </Link>
        </div>

        <div className="store-hero-art">
          <div className="hero-circle hero-circle-one"></div>
          <div className="hero-circle hero-circle-two"></div>

          <div className="hero-art-card">
            <span>✧</span>
            <strong>YOUR STYLE</strong>
            <small>YOUR RULES</small>
          </div>

          <span className="hero-art-caption">CITY / 001</span>
        </div>

        <div className="store-hero-bottom">
          <span>STYLE THAT FEELS LIKE YOU.</span>
          <span>01 — 04</span>
        </div>
      </section>

      {/* SHOP BY CATEGORY */}
      <section className="store-section">
        <div className="store-section-heading">
          <div>
            <span className="store-eyebrow">A WORLD OF CHOICES</span>
            <h2>Shop by category</h2>
          </div>

          <span className="store-heading-note">
            FIND YOUR KIND OF STYLE ↗
          </span>
        </div>

        <div className="store-category-grid">
          {collections.map((collection) => {
            const image = getCollectionImage(collection.image);

            return (
              <Link
                to={collection.link}
                key={collection.title}
                className={`store-category-card ${collection.className}`}
                onClick={() =>
                  handleCollectionClick(collection.category)
                }
              >
                <div className="store-category-image">
                  {image ? (
                    <img
                      src={image}
                      alt={collection.title}
                      loading="lazy"
                    />
                  ) : (
                    <span className="category-placeholder">✧</span>
                  )}
                </div>

                <div className="store-category-info">
                  <div>
                    <h3>{collection.title}</h3>
                    <p>{collection.subtitle}</p>
                  </div>

                  <span>↗</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* TRENDING PRODUCTS */}
      <section className="store-section store-trending-section">
        <div className="store-section-heading">
          <div>
            <span className="store-eyebrow">
              THE CROWD FAVOURITES
            </span>

            <h2>Trending now</h2>
          </div>

          <span className="store-heading-note">
            A FEW GOOD FINDS ✧
          </span>
        </div>

        {trendingProducts.length > 0 ? (
          <div className="store-product-grid">
            {trendingProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>
        ) : (
          <div className="store-empty">
            Products will appear here once they're available.
          </div>
        )}
      </section>

      {/* PERSONAL RECOMMENDATIONS */}
      <section className="store-personal-section">
        <div className="store-personal-copy">
          <span className="store-eyebrow">
            A LITTLE SOMETHING FOR YOU ✧
          </span>

          <h2>Picked for your kind of vibe.</h2>

          <p>
            We use your browsing and shopping activity to help
            discover products you might enjoy.
          </p>
        </div>

        {recommendedProduct ? (
          <div
            className="store-personal-product"
            onClick={() => openProduct(recommendedProduct)}
          >
            <div className="store-personal-image">
              <img
                src={recommendedProduct.image}
                alt={
                  recommendedProduct.name ||
                  recommendedProduct.title ||
                  "Recommended product"
                }
              />
            </div>

            <div className="store-personal-details">
              <span>✧ RECOMMENDED FOR YOU</span>

              <h3>
                {recommendedProduct.name ||
                  recommendedProduct.title ||
                  "Your next favourite"}
              </h3>

              <strong>
                ₹{Number(recommendedProduct.price).toLocaleString("en-IN")}
              </strong>

              <button
                onClick={(event) => {
                  event.stopPropagation();
                  openProduct(recommendedProduct);
                }}
              >
                DISCOVER PRODUCT ↗
              </button>
            </div>
          </div>
        ) : (
          <p className="store-empty">
            Explore products to discover recommendations.
          </p>
        )}
      </section>

      {/* EXPLORE ALL PRODUCTS */}
      <section className="store-section">
        <div className="store-section-heading">
          <div>
            <span className="store-eyebrow">
              {search ? "YOUR SEARCH RESULTS" : "MORE TO EXPLORE"}
            </span>

            <h2>
              {search
                ? `Results for "${search}"`
                : "Explore everything"}
            </h2>
          </div>

          <span className="store-heading-note">
            {filteredProducts.length} PRODUCTS
          </span>
        </div>

        {/* SEARCH BAR */}
        <div className="store-product-search">
          <span>⌕</span>

          <input
            type="search"
            placeholder="Search products, categories and more..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          {search && (
            <button onClick={() => setSearch("")}>
              Clear ×
            </button>
          )}
        </div>

        {featuredProducts.length > 0 ? (
          <div className="store-product-grid">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>
        ) : (
          <div className="store-empty">
            <span>✧</span>
            <h3>No products found</h3>
            <p>
              Try another search or explore a different category.
            </p>

            <button onClick={() => setSearch("")}>
              SHOW ALL PRODUCTS
            </button>
          </div>
        )}
      </section>

      {/* FOOTER */}
      <footer className="store-footer">
        <div className="store-footer-main">
          <div className="store-footer-brand">
            <Link to="/" className="store-logo">
              <span className="store-logo-mark">C</span>

              <span>
                CITY
                <strong>COLLECTION</strong>
              </span>
            </Link>

            <p>Wear what feels like you.</p>
          </div>

          <div className="store-footer-column">
            <h4>EXPLORE</h4>
            <Link to="/men">Men</Link>
            <Link to="/women">Women</Link>
            <Link to="/kids">Kids</Link>
            <Link to="/category/perfumes">Perfumes</Link>
          </div>

          <div className="store-footer-column">
            <h4>YOUR ACCOUNT</h4>
            <Link to="/user/profile">My Profile</Link>
            <Link to="/wishlist">My Wishlist</Link>
            <Link to="/cart">Shopping Cart</Link>
          </div>
        </div>

        <div className="store-footer-bottom">
          <span>
            © {new Date().getFullYear()} CITY COLLECTION
          </span>

          <span>MADE FOR YOUR EVERYDAY STYLE ✧</span>
        </div>
      </footer>

    </div>
  );
};

export default UserDashboard;

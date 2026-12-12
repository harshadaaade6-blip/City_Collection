
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useCart } from "../context/CartContext";
import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} from "../services/wishlistService";
import "./Collection.css";

const API_URL = "http://localhost:5000/api/products";

const collections = {
  perfumes: {
    title: "Perfumes",
    subtitle: "SCENTS THAT DEFINE YOU",
    description: "Discover fragrances that leave a lasting impression.",
    category: "Perfumes",
  },
  "beauty-skincare": {
    title: "Beauty & Skincare",
    subtitle: "YOUR BEAUTY, YOUR WAY",
    description: "Explore everyday essentials for your beauty routine.",
    category: "Beauty & Skincare",
  },
  accessories: {
    title: "Accessories",
    subtitle: "THE PERFECT FINISH",
    description: "Complete your look with carefully selected accessories.",
    category: "Accessories",
  },
  "bags-wallets": {
    title: "Bags & Wallets",
    subtitle: "CARRY YOUR STYLE",
    description: "Discover bags and wallets for every occasion.",
    category: "Bags & Wallets",
  },
  footwear: {
    title: "Footwear",
    subtitle: "STEP INTO STYLE",
    description: "Find the perfect pair for every step.",
    category: "Footwear",
  },
  "lifestyle-home": {
    title: "Lifestyle & Home",
    subtitle: "STYLE BEYOND FASHION",
    description: "Discover little things that make life beautiful.",
    category: "Lifestyle & Home",
  },
};

const Collection = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { cartCount, addToCart } = useCart();

  const currentCollection = collections[slug];

  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);

  const [wishlistIds, setWishlistIds] = useState(new Set());
  const [wishlistBusy, setWishlistBusy] = useState(new Set());

  // LOAD PRODUCTS
  useEffect(() => {
    setSelectedCategory("All");

    const fetchProducts = async () => {
      setLoading(true);

      try {
        const response = await fetch(API_URL);
        const data = await response.json();

        const allProducts = Array.isArray(data)
          ? data
          : data.products || [];

        const filteredProducts = allProducts
          .filter(
            (product) =>
              product.category?.trim().toLowerCase() ===
              currentCollection?.category.toLowerCase()
          )
          .map((product) => ({
            ...product,
            mainCategory: currentCollection.category,
            category: product.subcategory || "Other",
            image: product.image?.startsWith("http")
              ? product.image
              : `http://localhost:5000${product.image}`,
          }));

        setProducts(filteredProducts);
      } catch (error) {
        console.error("Error fetching collection:", error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    if (currentCollection) {
      fetchProducts();
    }
  }, [slug]);

  // LOAD CUSTOMER WISHLIST
  useEffect(() => {
    const fetchWishlist = async () => {
      if (!localStorage.getItem("customerToken")) {
        setWishlistIds(new Set());
        return;
      }

      try {
        const data = await getWishlist();

        setWishlistIds(
          new Set(data.map((item) => String(item._id || item.id)))
        );
      } catch (error) {
        console.error("Error loading wishlist:", error);
      }
    };

    fetchWishlist();
  }, []);

  // ADD OR REMOVE WISHLIST
  const handleWishlist = async (productId) => {
    if (!localStorage.getItem("customerToken")) {
      alert("Please login as a customer to use your wishlist.");
      navigate("/user/login");
      return;
    }

    const id = String(productId);

    if (wishlistBusy.has(id)) return;

    setWishlistBusy((previous) => new Set(previous).add(id));

    try {
      if (wishlistIds.has(id)) {
        await removeFromWishlist(id);

        setWishlistIds((previous) => {
          const updated = new Set(previous);
          updated.delete(id);
          return updated;
        });
      } else {
        await addToWishlist(id);

        setWishlistIds((previous) => new Set(previous).add(id));
      }
    } catch (error) {
      console.error("Wishlist error:", error);
      alert(error.message || "Unable to update wishlist. Please login again.");
    } finally {
      setWishlistBusy((previous) => {
        const updated = new Set(previous);
        updated.delete(id);
        return updated;
      });
    }
  };

  if (!currentCollection) {
    return (
      <div className="collection-page">
        <h2>Collection Not Found</h2>
        <Link to="/">Back to Home</Link>
      </div>
    );
  }

  const categories = [
    "All",
    ...new Set(products.map((product) => product.category)),
  ];

  const filteredProducts =
    selectedCategory === "All"
      ? products
      : products.filter(
          (product) => product.category === selectedCategory
        );

  return (
    <div className="collection-page">

      {/* HERO */}
      <section className="collection-hero">
        <div className="collection-hero-content">
          <p>THE CITY COLLECTION</p>
          <h1>{currentCollection.title}</h1>
          <h4>{currentCollection.subtitle}</h4>
          <p>{currentCollection.description}</p>

          <a href="#collection-products" className="collection-hero-btn">
            EXPLORE COLLECTION
          </a>
        </div>
      </section>

      {/* PRODUCTS */}
      <section className="collection-products" id="collection-products">
        <div className="collection-heading">
          <div>
            <p>CURATED FOR YOU</p>
            <h2>{currentCollection.title}</h2>
            <span>Find something you love.</span>
          </div>

          <Link to="/cart" className="collection-cart-counter">
            Cart ({cartCount})
          </Link>
        </div>

        {/* FILTERS */}
        <div className="collection-filters">
          {categories.map((item) => (
            <button
              key={item}
              className={selectedCategory === item ? "active" : ""}
              onClick={() => setSelectedCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {/* PRODUCT GRID */}
        {loading ? (
          <p className="collection-message">Loading products...</p>
        ) : filteredProducts.length > 0 ? (
          <div className="collection-grid">
            {filteredProducts.map((product) => {
              const productId = product._id || product.id;
              const id = String(productId);
              const isWishlisted = wishlistIds.has(id);

              return (
                <div className="collection-card" key={id}>
                  <div className="collection-image">

                    <Link
                      to={`/product/${productId}`}
                      state={{
                        product,
                        from: `/category/${slug}`,
                      }}
                    >
                      <img src={product.image} alt={product.name} />
                    </Link>

                    {/* WISHLIST HEART */}
                    <button
                      type="button"
                      className={`collection-wishlist-btn ${
                        isWishlisted ? "wishlisted" : ""
                      }`}
                      onClick={() => handleWishlist(productId)}
                      disabled={wishlistBusy.has(id)}
                      aria-label={
                        isWishlisted
                          ? "Remove from wishlist"
                          : "Add to wishlist"
                      }
                      title={
                        isWishlisted
                          ? "Remove from wishlist"
                          : "Add to wishlist"
                      }
                    >
                      {isWishlisted ? "♥" : "♡"}
                    </button>

                    {product.tag && (
                      <span className="collection-tag">
                        {product.tag}
                      </span>
                    )}

                    <button
                      className="collection-add-btn"
                      onClick={() => addToCart(product)}
                    >
                      ADD TO CART
                    </button>
                  </div>

                  <div className="collection-info">
                    <p>{product.category}</p>

                    <Link
                      to={`/product/${productId}`}
                      state={{
                        product,
                        from: `/category/${slug}`,
                      }}
                    >
                      <h3>{product.name}</h3>
                    </Link>

                    <strong>
                      ₹{Number(product.price).toLocaleString("en-IN")}
                    </strong>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="collection-message">
            <h3>No products available yet.</h3>
            <p>Check back soon for new arrivals!</p>
          </div>
        )}
      </section>

      {/* PROMO */}
      <section className="collection-promo">
        <h2>Make Every Choice Count.</h2>
        <p>Discover more from City Collection.</p>
        <Link to="/">EXPLORE MORE</Link>
      </section>

    </div>
  );
};

export default Collection;

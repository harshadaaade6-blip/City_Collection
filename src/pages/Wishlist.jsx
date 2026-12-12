
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  getWishlist,
  removeFromWishlist,
} from "../services/wishlistService";
import { useCart } from "../context/CartContext";
import "./Wishlist.css";

function Wishlist() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { addToCart } = useCart();
  const navigate = useNavigate();

  const loadWishlist = async () => {
    if (!localStorage.getItem("customerToken")) {
      setLoading(false);
      return;
    }

    try {
      setError("");
      const data = await getWishlist();
      setWishlist(Array.isArray(data) ? data : []);
    } catch (error) {
      setError(error.message || "Unable to load wishlist");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWishlist();

    const handleUpdate = () => loadWishlist();

    window.addEventListener("wishlist-updated", handleUpdate);

    return () => {
      window.removeEventListener("wishlist-updated", handleUpdate);
    };
  }, []);

  const handleRemove = async (productId) => {
    try {
      await removeFromWishlist(productId);

      setWishlist((previous) =>
        previous.filter(
          (item) => String(item.id || item._id) !== String(productId)
        )
      );

      window.dispatchEvent(new Event("wishlist-updated"));
    } catch (error) {
      alert(error.message || "Unable to remove product");
    }
  };

  const handleAddToCart = (product) => {
    addToCart(product);
  };

  if (!localStorage.getItem("customerToken")) {
    return (
      <div className="wishlist-page">
        <div className="wishlist-empty">
          <h1>Your Wishlist ♡</h1>
          <p>Please login to view your saved products.</p>
          <button onClick={() => navigate("/user/login")}>
            LOGIN
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="wishlist-page">
      <div className="wishlist-container">

        <div className="wishlist-heading">
          <p>YOUR PERSONAL COLLECTION</p>
          <h1>My Wishlist <span>♡</span></h1>
          <p>All the things you love, saved in one place.</p>
        </div>

        {loading ? (
          <p className="wishlist-message">Loading your wishlist...</p>
        ) : error ? (
          <div className="wishlist-empty">
            <h2>Something went wrong</h2>
            <p>{error}</p>
            <button onClick={loadWishlist}>TRY AGAIN</button>
          </div>
        ) : wishlist.length === 0 ? (
          <div className="wishlist-empty">
            <h2>Your wishlist is empty ♡</h2>
            <p>Explore our collections and save your favourites.</p>
            <Link to="/">EXPLORE COLLECTIONS</Link>
          </div>
        ) : (
          <>
            <p className="wishlist-count">
              {wishlist.length} SAVED PRODUCTS
            </p>

            <div className="wishlist-grid">
              {wishlist.map((item) => {
                const productId = item.id || item._id;

                const image = item.image?.startsWith("http")
                  ? item.image
                  : item.image
                    ? `http://localhost:5000${item.image}`
                    : "";

                return (
                  <div className="wishlist-card" key={productId}>

                    <Link
                      to={`/product/${productId}`}
                      state={{ product: item, from: "/" }}
                      className="wishlist-image"
                    >
                      <img src={image} alt={item.name} />
                    </Link>

                    <div className="wishlist-info">
                      <p>{item.subcategory || item.category}</p>

                      <Link
                        to={`/product/${productId}`}
                        state={{ product: item, from: "/" }}
                      >
                        <h3>{item.name}</h3>
                      </Link>

                      <h4>
                        ₹{Number(item.price).toLocaleString("en-IN")}
                      </h4>

                      <div className="wishlist-actions">
                        <button
                          className="wishlist-cart-btn"
                          onClick={() => handleAddToCart(item)}
                          disabled={item.stock === 0}
                        >
                          {item.stock === 0 ? "OUT OF STOCK" : "ADD TO CART"}
                        </button>

                        <button
                          className="wishlist-remove-btn"
                          onClick={() => handleRemove(productId)}
                        >
                          REMOVE ♥
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Wishlist;

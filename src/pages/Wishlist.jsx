
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  getWishlist,
  removeFromWishlist,
} from "../services/wishlistService";
import { useCart } from "../context/CartContext";
import "./Wishlist.css";

const API_URL = "http://localhost:5000";

function Wishlist() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState(null);

  const { addToCart } = useCart();
  const navigate = useNavigate();

  // LOAD WISHLIST
  const loadWishlist = async () => {
    if (!localStorage.getItem("customerToken")) {
      setWishlist([]);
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

  // IMAGE URL
  const getImage = (item) => {
    const image =
      item.image ||
      item.imageUrl ||
      item.images?.[0] ||
      "";

    if (!image) {
      return "https://placehold.co/500x600?text=City+Collection";
    }

    return image.startsWith("http")
      ? image
      : `${API_URL}${image.startsWith("/") ? "" : "/"}${image}`;
  };

  // REMOVE PRODUCT
  const handleRemove = async (productId) => {
    try {
      setRemovingId(String(productId));

      await removeFromWishlist(productId);

      setWishlist((previous) =>
        previous.filter(
          (item) =>
            String(item.id || item._id) !== String(productId)
        )
      );

      window.dispatchEvent(new Event("wishlist-updated"));
    } catch (error) {
      alert(error.message || "Unable to remove product");
    } finally {
      setRemovingId(null);
    }
  };

  // ADD TO CART
  const handleAddToCart = (product) => {
    addToCart(product);
  };

  // LOGIN REQUIRED
  if (!localStorage.getItem("customerToken")) {
    return (
      <div className="wishlist-page">
        <div className="wishlist-container">
          <div className="wishlist-empty">
            <span className="wishlist-empty-icon">♡</span>
            <p className="wishlist-eyebrow">CITY COLLECTION</p>
            <h1>Your Wishlist</h1>
            <p>Please login to view your saved favourites.</p>

            <button onClick={() => navigate("/user/login")}>
              LOGIN TO CONTINUE
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <main className="wishlist-page">
      <div className="wishlist-container">

        {/* HEADER */}
        <section className="wishlist-heading">
          <p className="wishlist-eyebrow">
            YOUR PERSONAL COLLECTION
          </p>

          <h1>
            My Wishlist <span>♡</span>
          </h1>

          <p>
            All the things you love, saved in one place.
          </p>

          <div className="wishlist-heading-line"></div>
        </section>

        {/* LOADING */}
        {loading ? (
          <div className="wishlist-message">
            <div className="wishlist-loader"></div>
            <p>Loading your favourites...</p>
          </div>
        ) : error ? (
          <div className="wishlist-empty">
            <span className="wishlist-empty-icon">!</span>
            <h2>Something went wrong</h2>
            <p>{error}</p>
            <button onClick={loadWishlist}>TRY AGAIN</button>
          </div>
        ) : wishlist.length === 0 ? (
          /* EMPTY WISHLIST */
          <div className="wishlist-empty">
            <span className="wishlist-empty-icon">♡</span>
            <p className="wishlist-eyebrow">NOTHING SAVED YET</p>
            <h2>Your wishlist is waiting.</h2>
            <p>
              Explore our collections and save the pieces you love.
            </p>

            <Link to="/">EXPLORE COLLECTIONS</Link>
          </div>
        ) : (
          <>
            {/* PRODUCT COUNT */}
            <div className="wishlist-toolbar">
              <div>
                <h2>Saved Favourites</h2>
                <p>
                  {wishlist.length}{" "}
                  {wishlist.length === 1 ? "product" : "products"} saved
                </p>
              </div>

              <Link to="/" className="wishlist-continue">
                CONTINUE SHOPPING →
              </Link>
            </div>

            {/* PRODUCTS */}
            <div className="wishlist-grid">
              {wishlist.map((item, index) => {
                const productId = item.id || item._id;

                return (
                  <article
                    className="wishlist-card"
                    key={productId || index}
                  >
                    {/* IMAGE */}
                    <div className="wishlist-image-wrapper">
                      <Link
                        to={`/product/${productId}`}
                        state={{ product: item, from: "/wishlist" }}
                        className="wishlist-image"
                      >
                        <img
                          src={getImage(item)}
                          alt={item.name || "Wishlist product"}
                          onError={(event) => {
                            event.currentTarget.src =
                              "https://placehold.co/500x600?text=Product";
                          }}
                        />
                      </Link>

                      <button
                        className="wishlist-heart"
                        title="Remove from wishlist"
                        onClick={() => handleRemove(productId)}
                        disabled={removingId === String(productId)}
                      >
                        {removingId === String(productId) ? "..." : "♥"}
                      </button>
                    </div>

                    {/* PRODUCT INFO */}
                    <div className="wishlist-info">
                      <p className="wishlist-category">
                        {item.subcategory ||
                          item.category ||
                          item.mainCategory ||
                          "COLLECTION"}
                      </p>

                      <Link
                        to={`/product/${productId}`}
                        state={{ product: item, from: "/wishlist" }}
                        className="wishlist-product-name"
                      >
                        {item.name || item.title || "Product"}
                      </Link>

                      <div className="wishlist-price">
                        ₹
                        {Number(
                          item.price ?? item.sellingPrice ?? 0
                        ).toLocaleString("en-IN")}
                      </div>

                      <button
                        className="wishlist-cart-btn"
                        onClick={() => handleAddToCart(item)}
                        disabled={item.stock === 0}
                      >
                        {item.stock === 0
                          ? "OUT OF STOCK"
                          : "ADD TO CART"}
                      </button>

                      <button
                        className="wishlist-remove-btn"
                        onClick={() => handleRemove(productId)}
                        disabled={removingId === String(productId)}
                      >
                        REMOVE FROM WISHLIST
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </div>
    </main>
  );
}

export default Wishlist;

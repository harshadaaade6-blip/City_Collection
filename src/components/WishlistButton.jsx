
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} from "../services/wishlistService";

function WishlistButton({ product }) {
  const navigate = useNavigate();
  const [liked, setLiked] = useState(false);
  const [loading, setLoading] = useState(false);

  const productId = product?._id || product?.id;

  useEffect(() => {
    const loadWishlist = async () => {
      if (!localStorage.getItem("customerToken")) return;

      try {
        const data = await getWishlist();
        setLiked(
          data.some(
            (item) => String(item.id || item._id) === String(productId)
          )
        );
      } catch (error) {
        console.error("Wishlist loading error:", error);
      }
    };

    loadWishlist();
  }, [productId]);

  const handleWishlist = async () => {
    if (!localStorage.getItem("customerToken")) {
      navigate("/user/login");
      return;
    }

    if (!productId || loading) return;

    setLoading(true);

    try {
      if (liked) {
        await removeFromWishlist(productId);
        setLiked(false);
      } else {
        await addToWishlist(productId);
        setLiked(true);
      }

      window.dispatchEvent(new Event("wishlist-updated"));
    } catch (error) {
      alert(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleWishlist}
      disabled={loading}
      title={liked ? "Remove from wishlist" : "Add to wishlist"}
      aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
      style={{
        position: "absolute",
        top: "12px",
        right: "12px",
        width: "38px",
        height: "38px",
        borderRadius: "50%",
        border: "none",
        background: "#fff",
        color: liked ? "#c0394b" : "#302820",
        fontSize: "21px",
        cursor: "pointer",
        zIndex: 5,
        boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
      }}
    >
      {loading ? "…" : liked ? "♥" : "♡"}
    </button>
  );
}

export default WishlistButton;


import React from "react";
import "./WishlistToast.css";

const WishlistToast = ({ toast }) => {
  if (!toast) return null;

  return (
    <div
      className={`wishlist-toast ${
        toast.type === "error" ? "error" : ""
      }`}
    >
      {toast.message}
    </div>
  );
};

export default WishlistToast;


import { useEffect, useState } from "react";
import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} from "../services/wishlistService";

export const useWishlist = () => {
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const [busyIds, setBusyIds] = useState(new Set());
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const loadWishlist = async () => {
      if (!localStorage.getItem("customerToken")) return;

      try {
        const data = await getWishlist();

        setWishlistIds(
          new Set(data.map((item) => String(item._id || item.id)))
        );
      } catch (error) {
        console.error("Wishlist loading error:", error);
      }
    };

    loadWishlist();
  }, []);

  const showToast = (message, type = "success") => {
    setToast({ message, type });

    setTimeout(() => {
      setToast(null);
    }, 2500);
  };

  const toggleWishlist = async (productId, onLoginRequired) => {
    if (!localStorage.getItem("customerToken")) {
      showToast("Please login to use your wishlist.", "error");

      if (onLoginRequired) onLoginRequired();
      return;
    }

    if (!productId) {
      showToast("This product cannot be saved yet.", "error");
      return;
    }

    const id = String(productId);

    if (busyIds.has(id)) return;

    setBusyIds((previous) => new Set(previous).add(id));

    try {
      if (wishlistIds.has(id)) {
        await removeFromWishlist(id);

        setWishlistIds((previous) => {
          const updated = new Set(previous);
          updated.delete(id);
          return updated;
        });

        showToast("Removed from your wishlist.");
      } else {
        await addToWishlist(id);

        setWishlistIds((previous) => new Set(previous).add(id));

        showToast("Added to your wishlist! ♥");
      }
    } catch (error) {
      console.error("Wishlist error:", error);

      showToast(
        error.message || "Unable to update your wishlist.",
        "error"
      );
    } finally {
      setBusyIds((previous) => {
        const updated = new Set(previous);
        updated.delete(id);
        return updated;
      });
    }
  };

  return {
    wishlistIds,
    busyIds,
    toast,
    toggleWishlist,
  };
};

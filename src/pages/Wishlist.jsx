
import React, { useEffect, useState } from "react";
import {
  getWishlist,
  removeFromWishlist
} from "../services/wishlistService";

function Wishlist() {
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    loadWishlist();
  }, []);

  const loadWishlist = async () => {
    try {
      const response = await getWishlist();
      setWishlist(response.data);
    } catch (error) {
      console.error("Error loading wishlist", error);
    }
  };

  const handleRemove = async (productId) => {
    try {
      await removeFromWishlist(productId);
      loadWishlist();
    } catch (error) {
      console.error("Error removing product", error);
    }
  };

  return (
    <div className="container mt-4">
      <h2>My Wishlist ❤️</h2>

      {wishlist.length === 0 ? (
        <p>Your wishlist is empty.</p>
      ) : (
        <div className="row">
          {wishlist.map((item) => (
            <div className="col-md-4 mb-3" key={item.productId}>
              <div className="card">
                <img
                  src={item.image}
                  className="card-img-top"
                  alt={item.name}
                />

                <div className="card-body">
                  <h5>{item.name}</h5>
                  <p>₹{item.price}</p>

                  <button
                    className="btn btn-danger"
                    onClick={() => handleRemove(item.productId)}
                  >
                    Remove ❤️
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Wishlist;


const API_URL = "http://localhost:5000/api/wishlist";

const getHeaders = () => {
  const token = localStorage.getItem("customerToken");

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
};

// GET WISHLIST
export const getWishlist = async () => {
  const response = await fetch(API_URL, {
    method: "GET",
    headers: getHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to load wishlist");
  }

  return data;
};

// ADD TO WISHLIST
export const addToWishlist = async (productId) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ productId }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to add product");
  }

  return data;
};

// REMOVE FROM WISHLIST
export const removeFromWishlist = async (productId) => {
  const response = await fetch(`${API_URL}/${productId}`, {
    method: "DELETE",
    headers: getHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to remove product");
  }

  return data;
};

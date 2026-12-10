
const API_URL = "http://localhost:5000/api";

export const getToken = () =>
  localStorage.getItem("sellerToken");

export const sellerRequest = async (url, options = {}) => {
  const {
    requiresAuth = true,
    ...fetchOptions
  } = options;

  const headers = {
    ...fetchOptions.headers,
  };

  if (requiresAuth) {
    const token = getToken();

    if (!token) {
      throw new Error("Please login again.");
    }

    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${url}`, {
    ...fetchOptions,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};

// SELLER PRODUCTS
export const getProducts = () =>
  sellerRequest("/products/mine");

// ADD PRODUCT
export const addProduct = (formData) =>
  sellerRequest("/products", {
    method: "POST",
    body: formData,
  });

// UPDATE PRODUCT
export const updateProduct = (id, formData) =>
  sellerRequest(`/products/${id}`, {
    method: "PUT",
    body: formData,
  });

// DELETE PRODUCT
export const deleteProduct = (id) =>
  sellerRequest(`/products/${id}`, {
    method: "DELETE",
  });

// SELLER LOGIN
export const loginSeller = (credentials) =>
  sellerRequest("/auth/login", {
    method: "POST",
    requiresAuth: false,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

// SELLER REGISTRATION
export const registerSeller = (details) =>
  sellerRequest("/auth/register", {
    method: "POST",
    requiresAuth: false,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(details),
  });

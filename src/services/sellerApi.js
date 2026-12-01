const API_URL = "http://localhost:5000/api";

export const getToken = () => localStorage.getItem("sellerToken");

export const sellerRequest = async (url, options = {}) => {
  const token = getToken();

  const headers = {
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  // For FormData, don't set Content-Type manually
  const response = await fetch(`${API_URL}${url}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};

export const getProducts = () => sellerRequest("/products");

export const addProduct = (formData) =>
  sellerRequest("/products", {
    method: "POST",
    body: formData,
  });

export const updateProduct = (id, formData) =>
  sellerRequest(`/products/${id}`, {
    method: "PUT",
    body: formData,
  });

export const deleteProduct = (id) =>
  sellerRequest(`/products/${id}`, {
    method: "DELETE",
  });

export const loginSeller = (credentials) =>
  sellerRequest("/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

export const registerSeller = (details) =>
  sellerRequest("/auth/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(details),
  });

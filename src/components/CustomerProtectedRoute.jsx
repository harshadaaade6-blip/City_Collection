import React from "react";
import { Navigate } from "react-router-dom";

const CustomerProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("customerToken");

  if (!token) {
    return <Navigate to="/user/login" replace />;
  }

  return children;
};

export default CustomerProtectedRoute;

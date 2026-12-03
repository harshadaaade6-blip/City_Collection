import React from "react";
import { Link, useNavigate } from "react-router-dom";
import "./UserDashboard.css";

const UserDashboard = () => {
  const navigate = useNavigate();

  const customer = JSON.parse(localStorage.getItem("customerData") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("customerToken");
    localStorage.removeItem("customerName");
    localStorage.removeItem("customerData");

    navigate("/user/login");
  };

  return (
    <div className="customer-dashboard">
      <div className="dashboard-header">
        <div>
          <p className="dashboard-label">CITY COLLECTION</p>
          <h1>My Dashboard</h1>
          <p>Welcome back, {customer.name || "Customer"}!</p>
        </div>

        <button onClick={handleLogout} className="dashboard-logout">
          LOGOUT
        </button>
      </div>

      <div className="dashboard-welcome">
        <h2>Hello, {customer.name || "Customer"}!</h2>
        <p>
          Welcome to your City Collection account. Explore your profile, orders
          and favourite collections.
        </p>
      </div>

      <div className="dashboard-grid">
        <Link to="/user/profile" className="dashboard-card">
          <span>👤</span>
          <h3>My Profile</h3>
          <p>View your personal details.</p>
          <strong>VIEW PROFILE →</strong>
        </Link>

        <Link to="/cart" className="dashboard-card">
          <span>🛍️</span>
          <h3>My Cart</h3>
          <p>Continue shopping with your selected items.</p>
          <strong>VIEW CART →</strong>
        </Link>

        <Link to="/men" className="dashboard-card">
          <span>👔</span>
          <h3>Men's Collection</h3>
          <p>Explore the latest men's fashion.</p>
          <strong>SHOP NOW →</strong>
        </Link>

        <Link to="/women" className="dashboard-card">
          <span>👗</span>
          <h3>Women's Collection</h3>
          <p>Discover styles for every occasion.</p>
          <strong>SHOP NOW →</strong>
        </Link>

        <Link to="/kids" className="dashboard-card">
          <span>🧸</span>
          <h3>Kids' Collection</h3>
          <p>Explore our kids' collection.</p>
          <strong>SHOP NOW →</strong>
        </Link>

        <div className="dashboard-card">
          <span>📦</span>
          <h3>My Orders</h3>
          <p>Your order history will appear here.</p>
          <strong>COMING SOON</strong>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;

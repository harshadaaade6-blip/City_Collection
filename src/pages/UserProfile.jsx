import React from "react";
import { Link, useNavigate } from "react-router-dom";
import "./UserDashboard.css";

const UserProfile = () => {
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
      <div className="profile-container">
        <Link to="/user/dashboard" className="profile-back">
          ← Back to Dashboard
        </Link>

        <div className="profile-heading">
          <div className="profile-avatar">
            {customer.name?.charAt(0).toUpperCase() || "U"}
          </div>

          <div>
            <p className="dashboard-label">MY ACCOUNT</p>
            <h1>{customer.name || "Customer"}</h1>
            <p>Your City Collection profile</p>
          </div>
        </div>

        <div className="profile-details">
          <h2>Personal Information</h2>

          <div className="profile-detail-row">
            <span>Full Name</span>
            <strong>{customer.name || "Not available"}</strong>
          </div>

          <div className="profile-detail-row">
            <span>Email Address</span>
            <strong>{customer.email || "Not available"}</strong>
          </div>

          <div className="profile-detail-row">
            <span>Phone Number</span>
            <strong>{customer.phone || "Not available"}</strong>
          </div>

          <button onClick={handleLogout} className="profile-logout">
            LOGOUT
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;

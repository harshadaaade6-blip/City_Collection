import React from "react";
import { Link, useNavigate } from "react-router-dom";
import "./UserProfile.css";

const UserProfile = () => {
  const navigate = useNavigate();

  let customer = {};

  try {
    customer = JSON.parse(
      localStorage.getItem("customerData") || "{}"
    );
  } catch {
    customer = {};
  }

  const handleLogout = () => {
    localStorage.removeItem("customerToken");
    localStorage.removeItem("customerName");
    localStorage.removeItem("customerData");

    navigate("/user/login");
  };

  const name = customer.name || "Customer";
  const initial = name.charAt(0).toUpperCase();

  return (
    <div className="profile-page">
      <div className="profile-container">

        <Link to="/user/dashboard" className="profile-back">
          ← Back to Dashboard
        </Link>

        <div className="profile-heading">
          <div className="profile-avatar">
            {initial}
          </div>

          <div className="profile-heading-text">
            <p className="profile-eyebrow">MY ACCOUNT</p>
            <h1>{name}</h1>
            <p>Your City Collection profile</p>
          </div>
        </div>

        <div className="profile-details">
          <div className="profile-section-heading">
            <div>
              <span>ACCOUNT DETAILS</span>
              <h2>Personal Information</h2>
            </div>

            <span className="profile-star">✧</span>
          </div>

          <div className="profile-detail-row">
            <div>
              <span className="profile-detail-label">FULL NAME</span>
              <strong>{customer.name || "Not available"}</strong>
            </div>
            <span className="profile-detail-icon">♙</span>
          </div>

          <div className="profile-detail-row">
            <div>
              <span className="profile-detail-label">EMAIL ADDRESS</span>
              <strong>{customer.email || "Not available"}</strong>
            </div>
            <span className="profile-detail-icon">✉</span>
          </div>

          <div className="profile-detail-row">
            <div>
              <span className="profile-detail-label">PHONE NUMBER</span>
              <strong>{customer.phone || "Not available"}</strong>
            </div>
            <span className="profile-detail-icon">☎</span>
          </div>

          <button
            onClick={handleLogout}
            className="profile-logout"
          >
            LOG OUT OF YOUR ACCOUNT ↗
          </button>
        </div>

        <div className="profile-footer">
          <span>✧ CITY COLLECTION</span>
          <p>Wear what feels like you.</p>
        </div>

      </div>
    </div>
  );
};

export default UserProfile;
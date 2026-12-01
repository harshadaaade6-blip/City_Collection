import React from "react";
import { Link } from "react-router-dom";
const Nav = () => {
  return (
    <nav className="navbar navbar-expand-lg city-navbar">
      <div className="container">
        {/* Brand */}
        <a className="navbar-brand brand-name" href="/">
          CITY <span>COLLECTION</span>
        </a>

        {/* Mobile Toggle */}
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#cityNavbar"
          aria-controls="cityNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Navbar Links */}
        <div className="collapse navbar-collapse" id="cityNavbar">
          <ul className="navbar-nav mx-auto">
            <li className="nav-item">
              <Link className="nav-link" to="/">
                Home
              </Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/about">
                About Us
              </Link>
            </li>

            <li className="nav-item">
              <li className="nav-item">
                <Link className="nav-link" to="/men">
                  Men
                </Link>
              </li>
            </li>

            <li className="nav-item">
              <li className="nav-item">
                <Link className="nav-link" to="/women">
                  Women
                </Link>
              </li>
            </li>

            <li className="nav-item">
              <li className="nav-item">
                <Link className="nav-link" to="/kids">
                  Kids
                </Link>
              </li>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/seller/login">
                Seller
              </Link>
            </li>
            <li className="nav-item">
              <a className="nav-link new-arrivals" href="#new-arrivals">
                New Arrivals
              </a>
            </li>
          </ul>

          {/* Search and Cart */}
          <div className="nav-actions d-flex align-items-center gap-3">
            <a href="#search" className="nav-icon" title="Search">
              🔍
            </a>

            <a href="#account" className="nav-icon" title="Account">
              👤
            </a>

            <a
              href="#cart"
              className="nav-icon cart-icon"
              title="Shopping Cart"
            >
              🛍️
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Nav;

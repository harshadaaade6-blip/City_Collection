import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

const Nav = () => {
  const { cartCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar navbar-expand-lg city-navbar">
      <div className="container">
        <Link className="navbar-brand brand-name" to="/" onClick={closeMenu}>
          CITY <span>COLLECTION</span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-controls="cityNavbar"
          aria-expanded={menuOpen}
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div
          className={`collapse navbar-collapse ${menuOpen ? "show" : ""}`}
          id="cityNavbar"
        >
          <ul className="navbar-nav mx-auto">
            <li className="nav-item">
              <Link className="nav-link" to="/" onClick={closeMenu}>
                Home
              </Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/about" onClick={closeMenu}>
                About Us
              </Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/men" onClick={closeMenu}>
                Men
              </Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/women" onClick={closeMenu}>
                Women
              </Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/kids" onClick={closeMenu}>
                Kids
              </Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/seller/login" onClick={closeMenu}>
                Seller
              </Link>
            </li>

            <li className="nav-item">
              <a
                className="nav-link new-arrivals"
                href="#new-arrivals"
                onClick={closeMenu}
              >
                New Arrivals
              </a>
            </li>
          </ul>

          <div className="nav-actions d-flex align-items-center gap-3">
            <a href="#search" className="nav-icon">
              🔍
            </a>
            <Link
              to="/user/profile"
              className="nav-icon"
              onClick={closeMenu}
              title="My Profile"
            >
              👤
            </Link>

            <Link to="/cart" className="nav-icon cart-icon" onClick={closeMenu}>
              🛍️ <span>{cartCount}</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Nav;

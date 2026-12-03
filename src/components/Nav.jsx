import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "./Nav.css";

const Nav = () => {
  const { cartCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="city-navbar">
      <div className="city-nav-container">
        <Link to="/" className="city-brand" onClick={closeMenu}>
          CITY <span>COLLECTION.</span>
        </Link>

        <button
          className={`city-menu-toggle ${menuOpen ? "active" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <div className={`city-nav-content ${menuOpen ? "open" : ""}`}>
          <div className="city-nav-links">
            <Link to="/" onClick={closeMenu}>
              Home
            </Link>
            <Link to="/about" onClick={closeMenu}>
              About
            </Link>
            <Link to="/men" onClick={closeMenu}>
              Men
            </Link>
            <Link to="/women" onClick={closeMenu}>
              Women
            </Link>
            <Link to="/kids" onClick={closeMenu}>
              Kids
            </Link>
            <Link to="/seller/login" onClick={closeMenu}>
              Seller
            </Link>
          </div>

          <div className="city-nav-actions">
            <Link to="/user/profile" title="My Profile" onClick={closeMenu}>
              ♙
            </Link>

            <Link to="/cart" className="city-cart" onClick={closeMenu}>
              ♧<span>{cartCount}</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Nav;

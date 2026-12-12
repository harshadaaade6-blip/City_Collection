import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "./Nav.css";
import { getToken } from "../services/sellerApi";
import { useEffect } from "react";
import { getWishlist } from "../services/wishlistService";

const Nav = () => {
  const { cartCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [wishlistCount, setWishlistCount] = useState(0);

  useEffect(() => {
    const loadCount = async () => {
      if (!localStorage.getItem("customerToken")) {
        setWishlistCount(0);
        return;
      }

      try {
        const data = await getWishlist();
        setWishlistCount(Array.isArray(data) ? data.length : 0);
      } catch {
        setWishlistCount(0);
      }
    };

    loadCount();

    window.addEventListener("wishlist-updated", loadCount);

    return () => {
      window.removeEventListener("wishlist-updated", loadCount);
    };
  }, []);
  const closeMenu = () => {
    setMenuOpen(false);
    setShopOpen(false);
  };

  const collections = [
    { name: "Men", path: "/men" },
    { name: "Women", path: "/women" },
    { name: "Kids", path: "/kids" },
    { name: "Perfumes", path: "/category/perfumes" },
    { name: "Beauty & Skincare", path: "/category/beauty-skincare" },
    { name: "Accessories", path: "/category/accessories" },
    { name: "Bags & Wallets", path: "/category/bags-wallets" },
    { name: "Footwear", path: "/category/footwear" },
    { name: "Lifestyle & Home", path: "/category/lifestyle-home" },
  ];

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

            <div className="city-shop-dropdown">
              <button
                className="city-shop-button"
                onClick={() => setShopOpen(!shopOpen)}
                aria-expanded={shopOpen}
              >
                Shop <span>⌄</span>
              </button>

              <div className={`city-shop-menu ${shopOpen ? "show" : ""}`}>
                {collections.map((item) => (
                  <Link key={item.path} to={item.path} onClick={closeMenu}>
                    {item.name}
                  </Link>
                ))}
              </div>
            </div>

            <Link
              to={getToken() ? "/seller/dashboard" : "/seller/login"}
              onClick={closeMenu}
            >
              Seller
            </Link>
          </div>

          <div className="city-nav-actions">
            <Link
              to="/wishlist"
              title="My Wishlist"
              onClick={closeMenu}
              className="city-wishlist"
            >
              ♡{wishlistCount > 0 && <span>{wishlistCount}</span>}
            </Link>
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

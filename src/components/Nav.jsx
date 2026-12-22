
import React, { useEffect, useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "./Nav.css";
import { getToken } from "../services/sellerApi";
import { getWishlist } from "../services/wishlistService";

const Nav = () => {
  const navigate = useNavigate();
  const { cartCount } = useCart();

  const [menuOpen, setMenuOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [search, setSearch] = useState("");

  const shopRef = useRef(null);

  // CLOSE MENUS
  const closeMenu = () => {
    setMenuOpen(false);
    setShopOpen(false);
  };

  // CLOSE SHOP DROPDOWN WHEN CLICKING OUTSIDE
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (shopRef.current && !shopRef.current.contains(event.target)) {
        setShopOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // WISHLIST COUNT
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

  // SEARCH - NO DROPDOWN
  const handleSearchSubmit = (event) => {
    event.preventDefault();

    const query = search.trim();

    if (!query) return;

    navigate(`/search?search=${encodeURIComponent(query)}`);

    setSearch("");
    closeMenu();
  };

  // COLLECTIONS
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

        {/* BRAND */}
        <Link to="/" className="city-brand" onClick={closeMenu}>
          CITY <span>COLLECTION.</span>
        </Link>

        {/* MOBILE MENU */}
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

          {/* NAV LINKS */}
          <div className="city-nav-links">

            <Link to="/" onClick={closeMenu}>
              Home
            </Link>

            <Link to="/about" onClick={closeMenu}>
              About
            </Link>

            {/* SHOP DROPDOWN */}
            <div className="city-shop-dropdown" ref={shopRef}>
              <button
                type="button"
                className="city-shop-button"
                onClick={() => setShopOpen((prev) => !prev)}
                aria-expanded={shopOpen}
              >
                Shop
                <span>{shopOpen ? "⌃" : "⌄"}</span>
              </button>

              <div className={`city-shop-menu ${shopOpen ? "show" : ""}`}>
                {collections.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={closeMenu}
                  >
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

          {/* SEARCH BAR */}
          <div className="city-search-wrapper">
            <form className="city-search" onSubmit={handleSearchSubmit}>
              <button type="submit" aria-label="Search">
                ⌕
              </button>

              <input
                type="search"
                placeholder="Search products..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />

              {search && (
                <button
                  type="button"
                  className="city-search-clear"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  ×
                </button>
              )}
            </form>
          </div>

          {/* ACTIONS */}
          <div className="city-nav-actions">

            <Link
              to="/wishlist"
              title="My Wishlist"
              className="city-wishlist"
              onClick={closeMenu}
            >
              ♡
              {wishlistCount > 0 && <span>{wishlistCount}</span>}
            </Link>

            <Link
              to="/user/profile"
              title="My Profile"
              onClick={closeMenu}
            >
              ♙
            </Link>

            <Link
              to="/cart"
              className="city-cart"
              onClick={closeMenu}
            >
              ♧
              <span>{cartCount}</span>
            </Link>

          </div>
        </div>
      </div>
    </nav>
  );
};

export default Nav;

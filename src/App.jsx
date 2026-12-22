import { BrowserRouter, Routes, Route } from "react-router-dom";

import Nav from "./components/Nav";
import ScrollToTop from "./components/ScrollToTop";

import Home from "./pages/Home";
import About from "./pages/About";
import Men from "./pages/Men";
import Women from "./pages/Women";
import Kids from "./pages/Kids";
import Collection from "./pages/Collection";

import Cart from "./pages/Cart";
import ProductDetails from "./pages/ProductDetails";
import Wishlist from "./pages/Wishlist";

import SellerLogin from "./pages/SellerLogin";
import SellerRegister from "./pages/SellerRegister";
import SellerDashboard from "./pages/SellerDashboard";

import UserLogin from "./pages/UserLogin";
import UserRegister from "./pages/UserRegister";
import UserDashboard from "./pages/UserDashboard";
import UserProfile from "./pages/UserProfile";

import CustomerProtectedRoute from "./components/CustomerProtectedRoute";
import SellerProtectedRoute from "./components/SellerProtectedRoute";

import SearchResults from "./pages/SearchResults";

function App() {
  return (
    <BrowserRouter>
      <Nav />
      <ScrollToTop />

      <Routes>
        {/* MAIN PAGES */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />

        {/* COLLECTIONS */}
        <Route path="/men" element={<Men />} />
        <Route path="/women" element={<Women />} />
        <Route path="/kids" element={<Kids />} />
        <Route path="/category/:slug" element={<Collection />} />

        {/* SHOPPING */}
        <Route path="/cart" element={<Cart />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/wishlist" element={<Wishlist />} />

        {/* SELLER */}
        <Route path="/seller/login" element={<SellerLogin />} />
        <Route path="/seller/register" element={<SellerRegister />} />

        <Route
          path="/seller/dashboard"
          element={
            <SellerProtectedRoute>
              <SellerDashboard />
            </SellerProtectedRoute>
          }
        />

        {/* CUSTOMER */}
        <Route path="/user/login" element={<UserLogin />} />
        <Route path="/user/register" element={<UserRegister />} />

        <Route
          path="/user/dashboard"
          element={
            <CustomerProtectedRoute>
              <UserDashboard />
            </CustomerProtectedRoute>
          }
        />

        <Route
          path="/user/profile"
          element={
            <CustomerProtectedRoute>
              <UserProfile />
            </CustomerProtectedRoute>
          }
        />

        {/* PAGE NOT FOUND */}
        <Route
          path="*"
          element={
            <div style={{ textAlign: "center", padding: "100px 20px" }}>
              <h1>404</h1>
              <p>Page not found.</p>
            </div>
          }
        />
        <Route path="/search" element={<SearchResults />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

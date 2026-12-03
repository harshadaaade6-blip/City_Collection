import { BrowserRouter, Routes, Route } from "react-router-dom";

import Nav from "./components/Nav";
import Home from "./pages/Home";
import About from "./pages/About";
import Men from "./pages/Men";
import Women from "./pages/Women";
import Kids from "./pages/Kids";
import Cart from "./pages/Cart";

import SellerLogin from "./pages/SellerLogin";
import SellerRegister from "./pages/SellerRegister";
import SellerDashboard from "./pages/SellerDashboard";

import { CartProvider } from "./context/CartContext";
import ProductDetails from "./pages/ProductDetails";
import UserLogin from "./pages/UserLogin";
import UserRegister from "./pages/UserRegister";
import UserDashboard from "./pages/UserDashboard";
import UserProfile from "./pages/UserProfile";
import CustomerProtectedRoute from "./components/CustomerProtectedRoute";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <Nav />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/men" element={<Men />} />
          <Route path="/women" element={<Women />} />
          <Route path="/kids" element={<Kids />} />
          <Route path="/cart" element={<Cart />} />

          <Route path="/seller/login" element={<SellerLogin />} />
          <Route path="/seller/register" element={<SellerRegister />} />
          <Route path="/seller/dashboard" element={<SellerDashboard />} />
          <Route path="/product/:id" element={<ProductDetails />} />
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
        </Routes>
      </CartProvider>
    </BrowserRouter>
  );
}

export default App;

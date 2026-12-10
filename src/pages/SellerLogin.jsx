import "./SellerLogin.css";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginSeller } from "../services/sellerApi";

const SellerLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const data = await loginSeller({
        email: email.trim().toLowerCase(),
        password,
      });

      if (!data.token || !data.seller) {
        throw new Error("Invalid login response.");
      }

      localStorage.setItem("sellerToken", data.token);
      localStorage.setItem("sellerName", data.seller.name);

      navigate("/seller/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="seller-login-page">
      <div className="seller-login-card">
        <Link to="/" className="seller-logo">
          CITY <span>COLLECTION</span>
        </Link>

        <p className="seller-welcome">SELLER PORTAL</p>
        <h1>Welcome Back</h1>

        <p className="seller-description">
          Login to manage your products and store.
        </p>

        {error && <div className="seller-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="seller-form-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="seller-form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="seller-login-btn"
            disabled={loading}
          >
            {loading ? "LOGGING IN..." : "LOGIN TO DASHBOARD"}
          </button>
        </form>

        <p className="seller-back-home">
          <Link to="/">← Back to shopping</Link>
        </p>
      </div>
    </div>
  );
};

export default SellerLogin;

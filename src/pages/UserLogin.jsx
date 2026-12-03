import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginCustomer } from "../services/customerApi";
import "./UserAuth.css";

const UserLogin = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await loginCustomer({ email, password });

      localStorage.setItem("customerToken", data.token);
      localStorage.setItem("customerName", data.customer.name);
      localStorage.setItem("customerData", JSON.stringify(data.customer));

      navigate("/user/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="user-auth-page">
      <div className="user-auth-card">
        <p className="auth-brand">CITY COLLECTION</p>

        <h2>Welcome Back</h2>
        <p className="auth-subtitle">Login to continue shopping.</p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "LOGGING IN..." : "LOGIN"}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/user/register">Create Account</Link>
        </p>
      </div>
    </div>
  );
};

export default UserLogin;

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerSeller } from "../services/sellerApi";

export default function SellerRegister() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    setupKey: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      await registerSeller(form);

      setMessage("Account created! Redirecting to login...");

      setTimeout(() => navigate("/seller/login"), 1200);
    } catch (error) {
      setMessage(error.message);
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

        <p className="seller-welcome">SELLER REGISTRATION</p>
        <h1>Create Account</h1>

        {message && <div className="seller-error">{message}</div>}

        <form onSubmit={handleSubmit}>
          <div className="seller-form-group">
            <label>Seller Name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="seller-form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="seller-form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              minLength={8}
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>

          <div className="seller-form-group">
            <label>Seller Setup Key</label>
            <input
              type="password"
              name="setupKey"
              value={form.setupKey}
              onChange={handleChange}
              required
            />
          </div>

          <button className="seller-login-btn" disabled={loading}>
            {loading ? "CREATING..." : "CREATE SELLER ACCOUNT"}
          </button>
        </form>

        <p className="seller-back-home">
          <Link to="/seller/login">Already registered? Login</Link>
        </p>
      </div>
    </div>
  );
}

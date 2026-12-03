import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerSeller } from "../services/sellerApi";

export default function SellerRegister() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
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
    setSuccess(false);
    setLoading(true);

    try {
      const data = await registerSeller(form);

      setSuccess(true);
      setMessage(`${data.message}. Redirecting to login...`);

      setTimeout(() => {
        navigate("/seller/login");
      }, 1500);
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

        <p className="seller-description">
          Create your seller account to manage your store and products.
        </p>

        {message && (
          <div
            className="seller-error"
            style={{
              background: success ? "#e6f7e9" : "#fde8e8",
              color: success ? "#207a35" : "#b42318",
            }}
          >
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="seller-form-group">
            <label>Seller Name</label>

            <input
              type="text"
              name="name"
              placeholder="Enter seller name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="seller-form-group">
            <label>Email Address</label>

            <input
              type="email"
              name="email"
              placeholder="Enter email address"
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
              placeholder="Create password"
              minLength={8}
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="seller-login-btn" disabled={loading}>
            {loading ? "CREATING ACCOUNT..." : "CREATE SELLER ACCOUNT"}
          </button>
        </form>

        <p className="seller-back-home">
          <Link to="/seller/login">Already registered? Login</Link>
        </p>
      </div>
    </div>
  );
}

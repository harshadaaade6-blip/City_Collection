
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Serve uploaded product images
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/products", require("./routes/products"));

const customerAuthRoutes = require("./routes/customerAuth");
const wishlistRoutes = require("./routes/wishlist");

app.use("/api/customer-auth", customerAuthRoutes);
app.use("/api/wishlist", wishlistRoutes);

// Home route
app.get("/", (req, res) => {
  res.send("City Collection API is running!");
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

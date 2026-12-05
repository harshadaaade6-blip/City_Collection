const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const router = express.Router();

const sellerFile = path.join(__dirname, "../data/seller.json");

// READ SELLER DATA
// Supports the old single-seller object and the new multiple-seller array.
function readSellers() {
  if (!fs.existsSync(sellerFile)) {
    fs.writeFileSync(sellerFile, "[]");
    return [];
  }

  const savedData = JSON.parse(fs.readFileSync(sellerFile, "utf8"));

  if (Array.isArray(savedData)) {
    return savedData;
  }

  // Migrate the existing single seller without losing the account.
  return savedData ? [savedData] : [];
}

// SAVE ALL SELLERS
function saveSellers(sellers) {
  fs.writeFileSync(sellerFile, JSON.stringify(sellers, null, 2));
}

// REGISTER SELLER
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters",
      });
    }

    const sellers = readSellers();
    const normalizedEmail = email.trim().toLowerCase();

    const existingSeller = sellers.find(
      (seller) => seller.email?.trim().toLowerCase() === normalizedEmail,
    );

    if (existingSeller) {
      return res.status(409).json({
        message: "An account with this email already exists. Please login.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const newSeller = {
      id: crypto.randomUUID(),
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    };

    sellers.push(newSeller);
    saveSellers(sellers);

    return res.status(201).json({
      message: "Seller account created successfully",
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      message: "Registration failed. Please try again.",
    });
  }
});

// SELLER LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const sellers = readSellers();
    const normalizedEmail = email.trim().toLowerCase();

    const seller = sellers.find(
      (item) => item.email?.trim().toLowerCase() === normalizedEmail,
    );

    if (!seller) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const matched = await bcrypt.compare(password, seller.password);

    if (!matched) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        message: "Server authentication configuration error",
      });
    }

    const token = jwt.sign(
      {
        id: seller.id,
        email: seller.email,
        name: seller.name,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "8h",
      },
    );

    return res.json({
      message: "Login successful",
      token,
      seller: {
        name: seller.name,
        email: seller.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Login failed. Please try again.",
    });
  }
});

module.exports = router;

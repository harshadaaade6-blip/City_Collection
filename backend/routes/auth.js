const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");

const router = express.Router();

const sellerFile = path.join(__dirname, "../data/seller.json");

// READ SELLER DATA
function readSeller() {
  if (!fs.existsSync(sellerFile)) {
    fs.writeFileSync(sellerFile, "null");
  }

  return JSON.parse(fs.readFileSync(sellerFile, "utf8"));
}

// SAVE SELLER DATA
function saveSeller(seller) {
  fs.writeFileSync(sellerFile, JSON.stringify(seller, null, 2));
}

// REGISTER SELLER
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters",
      });
    }

    const existingSeller = readSeller();

    // Only one seller account is allowed
    if (existingSeller) {
      return res.status(409).json({
        message: "Seller account already exists. Please login.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const seller = {
      id: "seller-1",
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
    };

    saveSeller(seller);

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

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const seller = readSeller();

    if (!seller) {
      return res.status(401).json({
        message: "No seller account found. Please register first.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (seller.email !== normalizedEmail) {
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

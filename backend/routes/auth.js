const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");

const router = express.Router();

const sellerFile = path.join(__dirname, "../data/seller.json");

function readSeller() {
  if (!fs.existsSync(sellerFile)) {
    fs.writeFileSync(sellerFile, "null");
  }

  return JSON.parse(fs.readFileSync(sellerFile, "utf8"));
}

function saveSeller(seller) {
  fs.writeFileSync(sellerFile, JSON.stringify(seller, null, 2));
}

// REGISTER
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, setupKey } = req.body;

    const expectedSetupKey = process.env.SELLER_SETUP_KEY?.trim();
    if (
      typeof setupKey !== "string" ||
      !expectedSetupKey ||
      setupKey.trim() !== expectedSetupKey
    ) {
      return res.status(403).json({
        message: "Invalid setup key",
      });
    }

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

    if (existingSeller && existingSeller.email !== email.toLowerCase()) {
      return res.status(409).json({
        message: "Seller account already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const seller = {
      id: "seller-1",
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
    };

    saveSeller(seller);

    res.status(201).json({
      message: existingSeller
        ? "Seller account password reset"
        : "Seller account created",
    });
  } catch (error) {
    res.status(500).json({
      message: "Registration failed",
    });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const seller = readSeller();

    if (!seller || seller.email !== email.toLowerCase()) {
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

    const token = jwt.sign(
      {
        id: seller.id,
        email: seller.email,
        name: seller.name,
      },
      process.env.JWT_SECRET,
      { expiresIn: "8h" },
    );

    res.json({
      message: "Login successful",
      token,
      seller: {
        name: seller.name,
        email: seller.email,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Login failed",
    });
  }
});

module.exports = router;

const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const router = express.Router();
router.get("/test", (req, res) => {
  res.json({
    message: "Customer authentication route is working!",
  });
});
const dataFile = path.join(__dirname, "../data/customer.json");

const readCustomers = () => {
  if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, "[]");
  }

  return JSON.parse(fs.readFileSync(dataFile, "utf8"));
};

const saveCustomers = (customers) => {
  fs.writeFileSync(dataFile, JSON.stringify(customers, null, 2));
};

// CUSTOMER REGISTRATION
router.post("/register", async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        message: "Please fill in all fields.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters.",
      });
    }

    const customers = readCustomers();

    const existingCustomer = customers.find(
      (customer) => customer.email.toLowerCase() === email.trim().toLowerCase(),
    );

    if (existingCustomer) {
      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const newCustomer = {
      id: crypto.randomUUID(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      password: hashedPassword,
    };

    customers.push(newCustomer);
    saveCustomers(customers);

    res.status(201).json({
      message: "Registration successful!",
    });
  } catch (error) {
    console.error("Customer registration error:", error);
    res.status(500).json({
      message: "Registration failed. Please try again.",
    });
  }
});

// CUSTOMER LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Please enter email and password.",
      });
    }

    const customers = readCustomers();

    const customer = customers.find(
      (item) => item.email === email.trim().toLowerCase(),
    );

    if (!customer) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const passwordMatch = await bcrypt.compare(password, customer.password);

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const token = jwt.sign(
      {
        id: customer.id,
        email: customer.email,
        role: "customer",
      },
      process.env.JWT_SECRET,
      { expiresIn: "8h" },
    );

    res.json({
      message: "Login successful!",
      token,
      customer: {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
      },
    });
  } catch (error) {
    console.error("Customer login error:", error);
    res.status(500).json({
      message: "Login failed. Please try again.",
    });
  }
});

module.exports = router;

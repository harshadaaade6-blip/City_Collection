const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const router = express.Router();

const productsFile = path.join(__dirname, "../data/products.json");
const ordersFile = path.join(__dirname, "../data/orders.json");

function readJSON(file, fallback = []) {
  try {
    if (!fs.existsSync(file)) {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, JSON.stringify(fallback, null, 2));
    }

    const data = JSON.parse(fs.readFileSync(file, "utf8"));
    return Array.isArray(data) ? data : fallback;
  } catch (error) {
    console.error("File read error:", error);
    throw new Error("Unable to read order data.");
  }
}

function saveOrders(orders) {
  fs.writeFileSync(ordersFile, JSON.stringify(orders, null, 2));
}

// CREATE DEMO ORDER
router.post("/create-order", (req, res) => {
  try {
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    if (items.length > 50) {
      return res.status(400).json({
        success: false,
        message: "Too many items in your cart.",
      });
    }

    const staticProducts = require("../data/staticProducts");
    const backendProducts = readJSON(productsFile);
    const products = [...backendProducts, ...staticProducts];
    const orderItems = [];
    let totalAmount = 0;

    for (const item of items) {
      const productId = String(item.productId || "").trim();
      const quantity = Number(item.quantity);

      if (
        !productId ||
        !Number.isSafeInteger(quantity) ||
        quantity < 1 ||
        quantity > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product or quantity.",
        });
      }

      const product = products.find(
        (p) =>
          String(p.id || "") === productId || String(p._id || "") === productId,
      );

      if (!product) {
        console.error("MISSING PRODUCT ID:", productId);

        return res.status(404).json({
          success: false,
          message: `Product not found. ID: ${productId}`,
        });
      }

      const price = Number(product.price);
      const stock = Number(product.stock);

      if (!Number.isFinite(price) || price <= 0) {
        return res.status(400).json({
          success: false,
          message: `Invalid price for ${product.name}.`,
        });
      }

      if (
        product.stock !== undefined &&
        product.stock !== null &&
        product.stock !== "" &&
        (!Number.isFinite(stock) || quantity > stock)
      ) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}.`,
        });
      }

      const lineTotal = price * quantity;

      totalAmount += lineTotal;

      orderItems.push({
        productId,
        name: product.name,
        quantity,
        price,
        lineTotal,
        sellerId: product.sellerId || null,
      });
    }

    const orderId =
      "CITY-" +
      Date.now() +
      "-" +
      crypto.randomBytes(3).toString("hex").toUpperCase();

    const order = {
      orderId,
      items: orderItems,
      amount: totalAmount,
      currency: "INR",
      paymentMethod: null,
      status: "awaiting-confirmation",
      demo: true,
      createdAt: new Date().toISOString(),
    };

    const orders = readJSON(ordersFile);
    orders.push(order);
    saveOrders(orders);

    return res.status(201).json({
      success: true,
      message: "Demo order created.",
      orderId,
      amount: totalAmount,
      currency: "INR",
      demo: true,
    });
  } catch (error) {
    console.error("Create order error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to create order.",
    });
  }
});

// CONFIRM DEMO PAYMENT OR COD
router.post("/verify", (req, res) => {
  try {
    const { orderId, paymentMethod } = req.body;

    const allowedMethods = ["DEMO_UPI", "DEMO_CARD", "COD"];

    if (
      typeof orderId !== "string" ||
      !allowedMethods.includes(paymentMethod)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid order or payment method.",
      });
    }

    const orders = readJSON(ordersFile);

    const orderIndex = orders.findIndex((order) => order.orderId === orderId);

    if (orderIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const order = orders[orderIndex];

    if (order.status !== "awaiting-confirmation") {
      return res.status(409).json({
        success: false,
        message: "This order has already been processed.",
      });
    }

    order.paymentMethod = paymentMethod;
    order.status =
      paymentMethod === "COD" ? "confirmed-cod" : "demo-payment-success";

    order.confirmedAt = new Date().toISOString();

    if (paymentMethod !== "COD") {
      order.demoPaymentId = "DEMO-" + crypto.randomBytes(5).toString("hex");
    }

    saveOrders(orders);

    return res.json({
      success: true,
      demo: true,
      orderId: order.orderId,
      paymentMethod,
      status: order.status,
      message:
        paymentMethod === "COD"
          ? "Cash on Delivery order confirmed."
          : "Demo payment successful. No real money was transferred.",
    });
  } catch (error) {
    console.error("Order confirmation error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to confirm your order.",
    });
  }
});

module.exports = router;

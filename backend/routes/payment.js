
const express = require("express");
const Razorpay = require("razorpay");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const router = express.Router();

// =====================================
// RAZORPAY CONFIGURATION
// =====================================
if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
  console.error("Razorpay API credentials are missing from .env");
}

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// =====================================
// FILE PATHS
// =====================================
const productsFile = path.join(__dirname, "../data/products.json");
const ordersFile = path.join(__dirname, "../data/orders.json");

// =====================================
// JSON FILE HELPERS
// =====================================
function readJSON(file, fallback = []) {
  if (!fs.existsSync(file)) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(fallback, null, 2));
  }

  const data = JSON.parse(fs.readFileSync(file, "utf8"));

  return Array.isArray(data) ? data : fallback;
}

function saveOrders(orders) {
  fs.writeFileSync(ordersFile, JSON.stringify(orders, null, 2));
}

// =====================================
// CREATE RAZORPAY ORDER
// POST /api/payment/create-order
// =====================================
router.post("/create-order", async (req, res) => {
  try {
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: "Your cart is empty",
      });
    }

    if (items.length > 50) {
      return res.status(400).json({
        message: "Too many items in cart",
      });
    }

    const products = readJSON(productsFile);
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
          message: "Invalid product or quantity",
        });
      }

      // Match either id or _id
      const product = products.find((p) => {
        return (
          String(p.id ?? "") === productId ||
          String(p._id ?? "") === productId
        );
      });

      if (!product) {
        console.error("Product not found:", productId);

        return res.status(404).json({
          message: `Product not found. ID: ${productId}`,
        });
      }

      const price = Number(product.price);
      const stock = Number(product.stock);

      if (!Number.isFinite(price) || price <= 0) {
        return res.status(400).json({
          message: `Invalid price for ${product.name}`,
        });
      }

      if (
        product.stock !== undefined &&
        product.stock !== null &&
        product.stock !== "" &&
        Number.isFinite(stock) &&
        quantity > stock
      ) {
        return res.status(400).json({
          message: `Insufficient stock for ${product.name}`,
        });
      }

      const unitPricePaise = Math.round(price * 100);
      const lineTotal = unitPricePaise * quantity;

      if (
        !Number.isSafeInteger(unitPricePaise) ||
        unitPricePaise <= 0 ||
        !Number.isSafeInteger(lineTotal)
      ) {
        return res.status(400).json({
          message: "Invalid product price or order amount",
        });
      }

      totalAmount += lineTotal;

      if (!Number.isSafeInteger(totalAmount)) {
        return res.status(400).json({
          message: "Order amount is too large",
        });
      }

      orderItems.push({
        productId: String(product.id ?? product._id),
        name: product.name,
        quantity,
        unitPricePaise,
        lineTotalPaise: lineTotal,
        sellerId: product.sellerId || null,
      });
    }

    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return res.status(500).json({
        message: "Razorpay credentials are not configured",
      });
    }

    // Create Razorpay order
    const razorpayOrder = await razorpay.orders.create({
      amount: totalAmount,
      currency: "INR",
      receipt: `CC_${crypto.randomUUID().replace(/-/g, "").slice(0, 20)}`,
    });

    // Save order locally
    const orders = readJSON(ordersFile);

    orders.push({
      orderId: razorpayOrder.id,
      items: orderItems,
      amount: totalAmount,
      currency: "INR",
      status: "created",
      createdAt: new Date().toISOString(),
    });

    saveOrders(orders);

    return res.status(201).json({
      message: "Payment order created successfully",
      keyId: process.env.RAZORPAY_KEY_ID,
      orderId: razorpayOrder.id,
      amount: totalAmount,
      currency: "INR",
    });
  } catch (error) {
    console.error("Create payment order error:", error);

    return res.status(500).json({
      message:
        process.env.NODE_ENV === "production"
          ? "Unable to create payment order"
          : error.message || "Unknown payment error",
    });
  }
});

// =====================================
// VERIFY RAZORPAY PAYMENT
// POST /api/payment/verify
// =====================================
router.post("/verify", (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (
      typeof razorpay_order_id !== "string" ||
      typeof razorpay_payment_id !== "string" ||
      typeof razorpay_signature !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing payment verification details",
      });
    }

    if (!process.env.RAZORPAY_KEY_SECRET) {
      return res.status(500).json({
        success: false,
        message: "Payment verification is not configured",
      });
    }

    // Generate expected signature
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const receivedBuffer = Buffer.from(razorpay_signature, "hex");
    const expectedBuffer = Buffer.from(expectedSignature, "hex");

    if (
      receivedBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(receivedBuffer, expectedBuffer)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature",
      });
    }

    // Find saved order
    const orders = readJSON(ordersFile);

    const orderIndex = orders.findIndex(
      (order) => order.orderId === razorpay_order_id
    );

    if (orderIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const order = orders[orderIndex];

    if (order.status === "paid") {
      if (order.paymentId === razorpay_payment_id) {
        return res.json({
          success: true,
          message: "Payment already verified",
          orderId: order.orderId,
        });
      }

      return res.status(409).json({
        success: false,
        message: "Order has already been paid",
      });
    }

    if (order.status !== "created") {
      return res.status(409).json({
        success: false,
        message: "Order cannot be verified",
      });
    }

    // Mark order as paid
    order.status = "paid";
    order.paymentId = razorpay_payment_id;
    order.paidAt = new Date().toISOString();

    saveOrders(orders);

    return res.json({
      success: true,
      message: "Payment verified successfully",
      orderId: order.orderId,
    });
  } catch (error) {
    console.error("Payment verification error:", error);

    return res.status(500).json({
      success: false,
      message:
        process.env.NODE_ENV === "production"
          ? "Payment verification failed"
          : error.message || "Unknown payment error",
    });
  }
});

module.exports = router;

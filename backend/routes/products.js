const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const auth = require("../middleware/auth");

const router = express.Router();

const dataFile = path.join(__dirname, "../data/products.json");
const uploadDir = path.join(__dirname, "../uploads");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

function readProducts() {
  if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, "[]");
  }

  return JSON.parse(fs.readFileSync(dataFile, "utf8"));
}

function saveProducts(products) {
  fs.writeFileSync(dataFile, JSON.stringify(products, null, 2));
}

// Image upload settings
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const uniqueName =
      crypto.randomUUID() + path.extname(file.originalname).toLowerCase();

    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,

  limits: {
    fileSize: 3 * 1024 * 1024, // 3 MB
  },

  fileFilter: (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG and WEBP images are allowed"));
    }
  },
});

// PUBLIC: GET ALL PRODUCTS
router.get("/", (req, res) => {
  const products = readProducts();

  res.json(products);
});

// PUBLIC: GET SINGLE PRODUCT
router.get("/:id", (req, res) => {
  const products = readProducts();

  const product = products.find((item) => item.id === req.params.id);

  if (!product) {
    return res.status(404).json({
      message: "Product not found",
    });
  }

  res.json(product);
});

// SELLER: ADD PRODUCT
router.post("/", auth, upload.single("image"), (req, res) => {
  const {
    name,
    description,
    price,
    category,
    subcategory,
    stock,
    imageUrl,
    tag,
  } = req.body;
  if (!name || !price || !category) {
    return res.status(400).json({
      message: "Name, price and category are required",
    });
  }

  const numericPrice = Number(price);
  const numericStock = Number(stock || 0);

  if (
    !Number.isFinite(numericPrice) ||
    numericPrice <= 0 ||
    !Number.isFinite(numericStock) ||
    numericStock < 0
  ) {
    return res.status(400).json({
      message: "Enter a valid price and stock quantity",
    });
  }

  const products = readProducts();

  const image = req.file ? `/uploads/${req.file.filename}` : imageUrl || "";

  const newProduct = {
    id: crypto.randomUUID(),
    name,
    description: description || "",
    price: numericPrice,
    category,
    stock: numericStock,
    image,
    tag: tag || "",
    createdAt: new Date().toISOString(),
    subcategory: subcategory || "",
  };

  products.unshift(newProduct);

  saveProducts(products);

  res.status(201).json({
    message: "Product added successfully",
    product: newProduct,
  });
});

// SELLER: UPDATE PRODUCT
router.put("/:id", auth, upload.single("image"), (req, res) => {
  const products = readProducts();

  const index = products.findIndex((item) => item.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({
      message: "Product not found",
    });
  }

  const oldProduct = products[index];

  const { name, description, price, category, stock, imageUrl, tag } = req.body;

  const numericPrice = Number(price);
  const numericStock = Number(stock);

  if (
    !name ||
    !category ||
    !Number.isFinite(numericPrice) ||
    numericPrice <= 0 ||
    !Number.isFinite(numericStock) ||
    numericStock < 0
  ) {
    return res.status(400).json({
      message: "Please enter valid product details",
    });
  }

  const updatedImage = req.file
    ? `/uploads/${req.file.filename}`
    : imageUrl || oldProduct.image;

  products[index] = {
    ...oldProduct,
    name,
    description: description || "",
    price: numericPrice,
    category,
    stock: numericStock,
    image: updatedImage,
    tag: tag || "",
    updatedAt: new Date().toISOString(),
  };

  saveProducts(products);

  res.json({
    message: "Product updated successfully",
    product: products[index],
  });
});

// SELLER: DELETE PRODUCT
router.delete("/:id", auth, (req, res) => {
  const products = readProducts();

  const product = products.find((item) => item.id === req.params.id);

  if (!product) {
    return res.status(404).json({
      message: "Product not found",
    });
  }

  const updatedProducts = products.filter((item) => item.id !== req.params.id);

  saveProducts(updatedProducts);

  // Delete uploaded image if stored locally
  if (product.image && product.image.startsWith("/uploads/")) {
    const imagePath = path.join(uploadDir, path.basename(product.image));

    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }
  }

  res.json({
    message: "Product deleted successfully",
  });
});

module.exports = router;

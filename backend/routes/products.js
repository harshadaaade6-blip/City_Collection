
const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const auth = require("../middleware/auth");

const router = express.Router();

const dataFile = path.join(__dirname, "../data/products.json");
const uploadDir = path.join(__dirname, "../uploads");

// Create required folders/files
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

function readProducts() {
  if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, "[]");
  }

  const products = JSON.parse(
    fs.readFileSync(dataFile, "utf8")
  );

  return Array.isArray(products) ? products : [];
}

function saveProducts(products) {
  fs.writeFileSync(
    dataFile,
    JSON.stringify(products, null, 2)
  );
}

// IMAGE UPLOAD
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    cb(null, crypto.randomUUID() + extension);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 3 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG and WEBP images are allowed"));
    }
  },
});

// =====================================
// PUBLIC: GET ALL PRODUCTS
// =====================================
router.get("/", (req, res) => {
  try {
    res.json(readProducts());
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Unable to load products",
    });
  }
});

// =====================================
// SELLER: GET ONLY OWN PRODUCTS
// =====================================
router.get("/mine", auth, (req, res) => {
  try {
    const products = readProducts();

    const sellerProducts = products.filter(
      (product) =>
        String(product.sellerId) === String(req.seller.id)
    );

    res.json(sellerProducts);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Unable to load seller products",
    });
  }
});

// =====================================
// PUBLIC: GET SINGLE PRODUCT
// =====================================
router.get("/:id", (req, res) => {
  try {
    const products = readProducts();

    const product = products.find(
      (item) => item.id === req.params.id
    );

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.json(product);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Unable to load product",
    });
  }
});

// =====================================
// SELLER: ADD PRODUCT
// =====================================
router.post("/", auth, upload.single("image"), (req, res) => {
  try {
    const {
      name,
      description,
      price,
      category,
      stock,
      imageUrl,
      tag,
      subcategory,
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
        message: "Enter valid price and stock",
      });
    }

    const products = readProducts();

    const newProduct = {
      id: crypto.randomUUID(),

      // IMPORTANT: SAVE SELLER OWNERSHIP
      sellerId: String(req.seller.id),
      sellerName: req.seller.name,

      name: name.trim(),
      description: description || "",
      price: numericPrice,
      category,
      stock: numericStock,

      image: req.file
        ? `/uploads/${req.file.filename}`
        : imageUrl || "",

      tag: tag || "",
      subcategory: subcategory || "",

      createdAt: new Date().toISOString(),
    };

    products.unshift(newProduct);

    saveProducts(products);

    res.status(201).json({
      message: "Product added successfully!",
      product: newProduct,
    });
  } catch (error) {
    console.error("Add product error:", error);

    res.status(500).json({
      message: "Unable to add product",
    });
  }
});

// =====================================
// SELLER: UPDATE OWN PRODUCT
// =====================================
router.put("/:id", auth, upload.single("image"), (req, res) => {
  try {
    const products = readProducts();

    const index = products.findIndex(
      (item) => item.id === req.params.id
    );

    if (index === -1) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    const oldProduct = products[index];

    if (
      String(oldProduct.sellerId) !== String(req.seller.id)
    ) {
      return res.status(403).json({
        message: "You cannot edit another seller's product",
      });
    }

    const {
      name,
      description,
      price,
      category,
      stock,
      imageUrl,
      tag,
      subcategory,
    } = req.body;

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

    products[index] = {
      ...oldProduct,
      name: name.trim(),
      description: description || "",
      price: numericPrice,
      category,
      stock: numericStock,
      image: req.file
        ? `/uploads/${req.file.filename}`
        : imageUrl || oldProduct.image,
      tag: tag || "",
      subcategory: subcategory || "",
      updatedAt: new Date().toISOString(),
    };

    saveProducts(products);

    res.json({
      message: "Product updated successfully!",
      product: products[index],
    });
  } catch (error) {
    console.error("Update product error:", error);

    res.status(500).json({
      message: "Unable to update product",
    });
  }
});

// =====================================
// SELLER: DELETE OWN PRODUCT
// =====================================
router.delete("/:id", auth, (req, res) => {
  try {
    const products = readProducts();

    const product = products.find(
      (item) => item.id === req.params.id
    );

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    if (
      String(product.sellerId) !== String(req.seller.id)
    ) {
      return res.status(403).json({
        message: "You cannot delete another seller's product",
      });
    }

    const updatedProducts = products.filter(
      (item) => item.id !== req.params.id
    );

    saveProducts(updatedProducts);

    // Remove uploaded image if applicable
    if (product.image?.startsWith("/uploads/")) {
      const imagePath = path.join(
        uploadDir,
        path.basename(product.image)
      );

      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    res.json({
      message: "Product deleted successfully!",
    });
  } catch (error) {
    console.error("Delete product error:", error);

    res.status(500).json({
      message: "Unable to delete product",
    });
  }
});

module.exports = router;

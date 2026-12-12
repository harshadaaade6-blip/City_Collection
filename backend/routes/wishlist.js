
const express = require("express");
const fs = require("fs");
const path = require("path");
const customerAuth = require("../middleware/customerAuth");

const router = express.Router();

const wishlistFile = path.join(__dirname, "../data/wishlists.json");
const productsFile = path.join(__dirname, "../data/products.json");

// Create wishlist file if it doesn't exist
if (!fs.existsSync(wishlistFile)) {
  fs.writeFileSync(wishlistFile, "[]");
}

function readWishlists() {
  return JSON.parse(fs.readFileSync(wishlistFile, "utf8"));
}

function saveWishlists(wishlists) {
  fs.writeFileSync(wishlistFile, JSON.stringify(wishlists, null, 2));
}

function readProducts() {
  return JSON.parse(fs.readFileSync(productsFile, "utf8"));
}

// =====================================
// GET CUSTOMER WISHLIST
// =====================================
router.get("/", customerAuth, (req, res) => {
  try {
    const wishlists = readWishlists();
    const products = readProducts();

    const customerWishlist = wishlists.find(
      (item) => item.customerId === req.customer.id
    );

    if (!customerWishlist) {
      return res.json([]);
    }

    const wishlistProducts = customerWishlist.productIds
      .map((productId) =>
        products.find((product) => product.id === productId)
      )
      .filter(Boolean);

    res.json(wishlistProducts);
  } catch (error) {
    console.error("Get wishlist error:", error);
    res.status(500).json({ message: "Unable to load wishlist" });
  }
});

// =====================================
// ADD PRODUCT TO WISHLIST
// =====================================
router.post("/", customerAuth, (req, res) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({
        message: "Product ID is required",
      });
    }

    const products = readProducts();

    const product = products.find(
      (item) => item.id === String(productId)
    );

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    const wishlists = readWishlists();

    let customerWishlist = wishlists.find(
      (item) => item.customerId === req.customer.id
    );

    if (!customerWishlist) {
      customerWishlist = {
        customerId: req.customer.id,
        productIds: [],
      };

      wishlists.push(customerWishlist);
    }

    if (customerWishlist.productIds.includes(String(productId))) {
      return res.status(200).json({
        message: "Product is already in your wishlist",
      });
    }

    customerWishlist.productIds.push(String(productId));

    saveWishlists(wishlists);

    res.status(201).json({
      message: "Product added to wishlist",
    });
  } catch (error) {
    console.error("Add wishlist error:", error);
    res.status(500).json({
      message: "Unable to add product to wishlist",
    });
  }
});

// =====================================
// REMOVE PRODUCT FROM WISHLIST
// =====================================
router.delete("/:productId", customerAuth, (req, res) => {
  try {
    const { productId } = req.params;
    const wishlists = readWishlists();

    const customerWishlist = wishlists.find(
      (item) => item.customerId === req.customer.id
    );

    if (!customerWishlist) {
      return res.status(404).json({
        message: "Wishlist not found",
      });
    }

    const updatedIds = customerWishlist.productIds.filter(
      (id) => id !== String(productId)
    );

    customerWishlist.productIds = updatedIds;

    saveWishlists(wishlists);

    res.json({
      message: "Product removed from wishlist",
    });
  } catch (error) {
    console.error("Remove wishlist error:", error);
    res.status(500).json({
      message: "Unable to remove product",
    });
  }
});

module.exports = router;

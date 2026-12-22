
import React, { useEffect, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";

import { useCart } from "../context/CartContext";

import menProducts from "../data/menProducts";
import womenProducts from "../data/womenProducts";
import kidsProducts from "../data/kidsProducts";

import { trackProductView } from "../utils/recommendationActivity";

import "./ProductDetails.css";

const API_URL = "http://localhost:5000";

const normalize = (value) =>
  String(value || "").trim().toLowerCase();

const getProductId = (product) =>
  product?._id || product?.id || product?.productId;

const getProductImage = (item) => {
  const image =
    item.image ||
    item.imageUrl ||
    item.images?.[0] ||
    "";

  if (!image) return "";

  return image.startsWith("http")
    ? image
    : `${API_URL}${image.startsWith("/") ? "" : "/"}${image}`;
};

const ProductDetails = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const { addToCart } = useCart();

  const localProducts = [
    ...(Array.isArray(menProducts) ? menProducts : []),
    ...(Array.isArray(womenProducts) ? womenProducts : []),
    ...(Array.isArray(kidsProducts) ? kidsProducts : []),
  ];

  const passedProduct = location.state?.product || null;

  const [product, setProduct] = useState(
    passedProduct &&
    String(getProductId(passedProduct)) === String(id)
      ? {
          ...passedProduct,
          image: getProductImage(passedProduct),
        }
      : null
  );

  const [allProducts, setAllProducts] = useState(localProducts);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  const previousPage = location.state?.from || "/";

  // LOAD PRODUCT
  useEffect(() => {
    let active = true;

    async function fetchProducts() {
      setLoading(true);

      // First check the product passed from the previous page.
      const stateProduct =
        passedProduct &&
        String(getProductId(passedProduct)) === String(id)
          ? passedProduct
          : null;

      // Then check local product files.
      const localProduct = localProducts.find(
        (item) => String(getProductId(item)) === String(id)
      );

      if (active && (stateProduct || localProduct)) {
        const found = stateProduct || localProduct;

        setProduct({
          ...found,
          image: getProductImage(found),
        });
      }

      try {
        const response = await fetch(`${API_URL}/api/products`);

        if (!response.ok) {
          throw new Error("Could not fetch products");
        }

        const data = await response.json();

        const backendProducts = Array.isArray(data)
          ? data
          : Array.isArray(data.products)
            ? data.products
            : [];

        const formattedBackendProducts = backendProducts.map((item) => ({
          ...item,
          image: getProductImage(item),
          mainCategory: item.mainCategory || item.category,
          category: item.subcategory || item.category || "Other",
        }));

        const combinedProducts = [
          ...localProducts,
          ...formattedBackendProducts,
        ];

        if (!active) return;

        setAllProducts(combinedProducts);

        const currentProduct = combinedProducts.find(
          (item) => String(getProductId(item)) === String(id)
        );

        if (currentProduct) {
          setProduct({
            ...currentProduct,
            image: getProductImage(currentProduct),
          });
        } else if (!stateProduct && !localProduct) {
          setProduct(null);
        }
      } catch (error) {
        console.error("Error fetching products:", error);

        if (active) {
          setAllProducts(localProducts);

          if (!stateProduct && !localProduct) {
            setProduct(null);
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchProducts();

    return () => {
      active = false;
    };
  }, [id]);

  // TRACK PRODUCT VIEWS
  useEffect(() => {
    if (product) {
      trackProductView(product);

      window.dispatchEvent(
        new Event("city-activity-updated")
      );
    }
  }, [product]);

  // COLLECTION
  const collectionSlug = previousPage
    .split("/")
    .filter(Boolean)
    .pop();

  const collectionCategories = {
    men: "Men",
    women: "Women",
    kids: "Kids",
    perfumes: "Perfumes",
    "beauty-skincare": "Beauty & Skincare",
    accessories: "Accessories",
    "bags-wallets": "Bags & Wallets",
    footwear: "Footwear",
    "lifestyle-home": "Lifestyle & Home",
  };

  const collectionCategory =
    collectionCategories[collectionSlug] ||
    product?.mainCategory ||
    product?.category;

  const relatedProducts = allProducts
    .filter((item) => {
      const sameCollection =
        normalize(item.mainCategory || item.category) ===
        normalize(collectionCategory);

      const differentProduct =
        String(getProductId(item)) !== String(id);

      return sameCollection && differentProduct;
    })
    .slice(0, 4);

  // ADD TO CART
  const handleAddToCart = () => {
    if (!product) return;

    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }

    window.dispatchEvent(
      new Event("city-activity-updated")
    );
  };

  // LOADING
  if (loading && !product) {
    return (
      <div className="product-not-found">
        <h2>Loading Product...</h2>
        <p>Please wait while we find your product.</p>
      </div>
    );
  }

  // NOT FOUND
  if (!product) {
    return (
      <div className="product-not-found">
        <h2>Product Not Found</h2>
        <p>Sorry, this product could not be found.</p>
        <Link to={previousPage}>Back to Shopping</Link>
      </div>
    );
  }

  return (
    <div className="product-details-page">
      <div className="product-details-container">

        <Link to={previousPage} className="product-back">
          ← Back to Shopping
        </Link>

        <div className="product-details-content">

          <div className="product-details-image">
            <img
              src={getProductImage(product)}
              alt={product.name || product.title || "Product"}
            />
          </div>

          <div className="product-details-info">

            {product.tag && (
              <p className="product-details-label">
                {product.tag}
              </p>
            )}

            <p className="product-details-category">
              {product.category || product.mainCategory}
            </p>

            <h1>{product.name || product.title}</h1>

            <h2>
              ₹
              {Number(
                product.price ?? product.sellingPrice ?? 0
              ).toLocaleString("en-IN")}
            </h2>

            <div className="product-details-divider"></div>

            <h3>Product Description</h3>

            <p className="product-description">
              {product.description ||
                "Discover comfort, quality and timeless style with this product from City Collection."}
            </p>

            {product.stock !== undefined && (
              <p className="product-stock">
                {product.stock > 0
                  ? `${product.stock} items available`
                  : "Currently out of stock"}
              </p>
            )}

            <div className="product-quantity">
              <span>Quantity</span>

              <div className="product-quantity-controls">
                <button
                  onClick={() =>
                    setQuantity((previous) =>
                      Math.max(1, previous - 1)
                    )
                  }
                >
                  −
                </button>

                <span>{quantity}</span>

                <button
                  onClick={() =>
                    setQuantity((previous) => previous + 1)
                  }
                  disabled={
                    product.stock !== undefined &&
                    quantity >= product.stock
                  }
                >
                  +
                </button>
              </div>
            </div>

            <button
              className="product-add-cart"
              onClick={handleAddToCart}
              disabled={product.stock === 0}
            >
              ADD TO CART
            </button>

            <Link to="/cart" className="product-view-cart">
              View Shopping Cart →
            </Link>
          </div>
        </div>

        {/* RELATED PRODUCTS */}
        <section className="related-products">
          <div className="related-heading">
            <p className="product-details-label">
              DISCOVER MORE
            </p>

            <h2>You May Also Like</h2>

            <p>
              More styles selected from this collection.
            </p>
          </div>

          {relatedProducts.length > 0 ? (
            <div className="related-products-grid">
              {relatedProducts.map((item) => {
                const itemId = getProductId(item);

                return (
                  <div
                    className="related-product-card"
                    key={itemId}
                  >
                    <Link
                      to={`/product/${itemId}`}
                      state={{
                        product: item,
                        from: previousPage,
                      }}
                      className="related-product-image"
                    >
                      <img
                        src={getProductImage(item)}
                        alt={item.name || item.title}
                      />
                    </Link>

                    <div className="related-product-info">
                      <h3>
                        <Link
                          to={`/product/${itemId}`}
                          state={{
                            product: item,
                            from: previousPage,
                          }}
                          style={{
                            color: "inherit",
                            textDecoration: "none",
                          }}
                        >
                          {item.name || item.title}
                        </Link>
                      </h3>

                      <p>
                        ₹
                        {Number(
                          item.price ?? item.sellingPrice ?? 0
                        ).toLocaleString("en-IN")}
                      </p>

                      <button onClick={() => addToCart(item)}>
                        ADD TO CART
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="related-empty">
              More products coming soon.
            </p>
          )}
        </section>
      </div>
    </div>
  );
};

export default ProductDetails;

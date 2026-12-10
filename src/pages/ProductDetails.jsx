import kidsProducts from "../data/kidsProducts";
import womenProducts from "../data/womenProducts";
import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";

import { useCart } from "../context/CartContext";
import menProducts from "../data/menProducts";
import "./ProductDetails.css";

const API_URL = "http://localhost:5000/api/products";

const normalize = (value) =>
  String(value || "")
    .trim()
    .toLowerCase();

const ProductDetails = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const { addToCart } = useCart();

  const [product, setProduct] = useState(location.state?.product || null);

  const [allProducts, setAllProducts] = useState([
    ...menProducts,
    ...kidsProducts,
    ...womenProducts,
  ]);
  const [quantity, setQuantity] = useState(1);

  const previousPage = location.state?.from || "/men";

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(API_URL);
        const data = await response.json();

        const products = Array.isArray(data) ? data : data.products || [];

        const formattedProducts = products.map((item) => ({
          ...item,
          mainCategory: item.category,
          category: item.subcategory || "Other",
          image: item.image?.startsWith("http")
            ? item.image
            : `http://localhost:5000${item.image}`,
        }));

        const combinedProducts = [
          ...menProducts,
          ...kidsProducts,
          ...womenProducts,
          ...formattedProducts,
        ];

        setAllProducts(combinedProducts);

        const currentProduct = combinedProducts.find(
          (item) => String(item._id || item.id) === String(id),
        );

        if (currentProduct) {
          setProduct(currentProduct);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
      }
    };

    fetchProducts();
  }, [id]);

  const collectionSlug = previousPage.split("/").filter(Boolean).pop();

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

      const differentProduct = String(item._id || item.id) !== String(id);

      return sameCollection && differentProduct;
    })
    .slice(0, 4);

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
  };

  if (!product) {
    return (
      <div className="product-not-found">
        <h2>Product Not Found</h2>
        <p>Sorry, this product could not be found.</p>
        <Link to={previousPage}>Back to Collection</Link>
      </div>
    );
  }

  return (
    <div className="product-details-page">
      <div className="product-details-container">
        {/* BACK BUTTON */}
        <Link to={previousPage} className="product-back">
          ← Back to Collection
        </Link>

        {/* PRODUCT DETAILS */}
        <div className="product-details-content">
          <div className="product-details-image">
            <img src={product.image} alt={product.name} />
          </div>

          <div className="product-details-info">
            {product.tag && (
              <p className="product-details-label">{product.tag}</p>
            )}

            <p className="product-details-category">{product.category}</p>

            <h1>{product.name}</h1>

            <h2>₹{product.price}</h2>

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

            {/* QUANTITY */}
            <div className="product-quantity">
              <span>Quantity</span>

              <div className="product-quantity-controls">
                <button
                  onClick={() =>
                    setQuantity((previous) => Math.max(1, previous - 1))
                  }
                >
                  −
                </button>

                <span>{quantity}</span>

                <button
                  onClick={() => setQuantity((previous) => previous + 1)}
                  disabled={
                    product.stock !== undefined && quantity >= product.stock
                  }
                >
                  +
                </button>
              </div>
            </div>

            {/* ADD TO CART */}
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
            <p className="product-details-label">DISCOVER MORE</p>

            <h2>You May Also Like</h2>

            <p>More styles selected from this collection.</p>
          </div>

          {relatedProducts.length > 0 ? (
            <div className="related-products-grid">
              {relatedProducts.map((item) => {
                const itemId = item._id || item.id;

                return (
                  <div className="related-product-card" key={itemId}>
                    <Link
                      to={`/product/${itemId}`}
                      state={{
                        product: item,
                        from: previousPage,
                      }}
                      className="related-product-image"
                    >
                      <img src={item.image} alt={item.name} />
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
                          {item.name}
                        </Link>
                      </h3>

                      <p>₹{item.price}</p>

                      <button onClick={() => addToCart(item)}>
                        ADD TO CART
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="related-empty">More products coming soon.</p>
          )}
        </section>
      </div>
    </div>
  );
};

export default ProductDetails;


import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "./Collection.css";

const API_URL = "http://localhost:5000/api/products";

const categoryNames = {
  perfumes: "Perfumes",
  "beauty-skincare": "Beauty & Skincare",
  accessories: "Accessories",
  "bags-wallets": "Bags & Wallets",
  footwear: "Footwear",
  "lifestyle-home": "Lifestyle & Home",
};

const Collection = () => {
  const { slug } = useParams();
  const { cartCount, addToCart } = useCart();

  const [products, setProducts] = useState([]);
  const [selectedSubcategory, setSelectedSubcategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const categoryName = categoryNames[slug];

  useEffect(() => {
    setSelectedSubcategory("All");

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Could not load products.");
        }

        const data = await response.json();

        const productList = Array.isArray(data)
          ? data
          : data.products || [];

        const filteredProducts = productList
          .filter(
            (product) =>
              product.category?.trim().toLowerCase() ===
              categoryName?.trim().toLowerCase()
          )
          .map((product) => {
            const image = product.image || product.imageUrl || "";

            return {
              ...product,
              mainCategory: categoryName,
              category: product.subcategory || "Other",
              image: image.startsWith("http")
                ? image
                : image
                  ? `http://localhost:5000${image}`
                  : "",
            };
          });

        setProducts(filteredProducts);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (categoryName) {
      fetchProducts();
    } else {
      setProducts([]);
      setLoading(false);
    }
  }, [categoryName]);

  const subcategories = [
    "All",
    ...new Set(
      products.map((product) => product.subcategory).filter(Boolean)
    ),
  ];

  const displayedProducts =
    selectedSubcategory === "All"
      ? products
      : products.filter(
          (product) => product.subcategory === selectedSubcategory
        );

  if (!categoryName) {
    return (
      <div className="collection-page collection-message">
        <h2>Collection Not Found</h2>
        <Link to="/">Back to Home</Link>
      </div>
    );
  }

  return (
    <div className="collection-page">

      {/* HERO */}
      <section className="collection-hero">
        <div className="collection-hero-content">
          <p>THE CITY COLLECTION</p>
          <h1>{categoryName}</h1>
          <p>
            Explore our {categoryName.toLowerCase()} collection.
          </p>
        </div>
      </section>

      {/* BREADCRUMB */}
      <div className="collection-breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <span>{categoryName}</span>

        <Link to="/cart" className="collection-cart-counter">
          Cart ({cartCount})
        </Link>
      </div>

      {/* FILTERS */}
      <section className="collection-products">
        <div className="collection-heading">
          <div>
            <p>CURATED FOR YOU</p>
            <h2>Explore Collection</h2>
            <span>{products.length} product(s) available</span>
          </div>
        </div>

        <div className="collection-filters">
          {subcategories.map((item) => (
            <button
              key={item}
              className={
                selectedSubcategory === item ? "active" : ""
              }
              onClick={() => setSelectedSubcategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {/* PRODUCTS */}
        {loading ? (
          <p className="collection-message">Loading products...</p>
        ) : error ? (
          <p className="collection-message">{error}</p>
        ) : displayedProducts.length === 0 ? (
          <div className="collection-message">
            <h3>No Products Yet</h3>
            <p>New products will appear here soon.</p>
            <Link to="/">Continue Shopping</Link>
          </div>
        ) : (
          <div className="collection-grid">
            {displayedProducts.map((product) => {
              const productId = product._id || product.id;

              return (
                <div className="collection-card" key={productId}>
                  <div className="collection-image">
                    <Link
                      to={`/product/${productId}`}
                      state={{
                        product,
                        from: `/category/${slug}`,
                      }}
                    >
                      {product.image ? (
                        <img src={product.image} alt={product.name} />
                      ) : (
                        <div className="collection-no-image">
                          No Image
                        </div>
                      )}
                    </Link>

                    {product.tag && (
                      <span className="collection-tag">
                        {product.tag}
                      </span>
                    )}

                    <button
                      className="collection-add-btn"
                      onClick={() => addToCart(product)}
                      disabled={Number(product.stock) <= 0}
                    >
                      {Number(product.stock) <= 0
                        ? "OUT OF STOCK"
                        : "ADD TO CART"}
                    </button>
                  </div>

                  <div className="collection-info">
                    <p>{product.category}</p>

                    <Link
                      to={`/product/${productId}`}
                      state={{
                        product,
                        from: `/category/${slug}`,
                      }}
                    >
                      <h3>{product.name}</h3>
                    </Link>

                    <strong>
                      ₹{Number(product.price || 0).toLocaleString("en-IN")}
                    </strong>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default Collection;

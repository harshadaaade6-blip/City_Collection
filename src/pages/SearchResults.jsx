
import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

import menProducts from "../data/menProducts";
import womenProducts from "../data/womenProducts";
import kidsProducts from "../data/kidsProducts";

import "./SearchResults.css";

const API_URL = "http://localhost:5000";

const departments = ["Men", "Women", "Kids"];

const collectionCategories = [
  "Perfumes",
  "Beauty & Skincare",
  "Accessories",
  "Bags & Wallets",
  "Footwear",
  "Lifestyle & Home",
];

// COLOR MAP
const colorMap = {
  black: "#171717",
  white: "#ffffff",
  grey: "#808080",
  gray: "#808080",
  charcoal: "#36454f",
  silver: "#c0c0c0",
  beige: "#d8c3a5",
  cream: "#fffdd0",
  brown: "#795548",
  tan: "#d2b48c",
  camel: "#c19a6b",
  chocolate: "#795548",
  blue: "#315b91",
  "navy blue": "#172b4d",
  navy: "#172b4d",
  "sky blue": "#87ceeb",
  sky: "#87ceeb",
  "baby blue": "#89cff0",
  red: "#d32f2f",
  maroon: "#800000",
  wine: "#722f37",
  pink: "#e9a1b5",
  "baby pink": "#f4c2c2",
  "hot pink": "#ff69b4",
  purple: "#8054a1",
  lavender: "#b9a0d0",
  green: "#38834a",
  "olive green": "#808000",
  olive: "#808000",
  "mint green": "#98ff98",
  teal: "#008080",
  yellow: "#f2cc45",
  mustard: "#d4a017",
  orange: "#e88932",
  peach: "#ffcba4",
  coral: "#ff7f50",
  gold: "#d4af37",
  multicolor: "linear-gradient(90deg, red, yellow, blue, green)",
};

const colorNames = Object.keys(colorMap).sort(
  (a, b) => b.length - a.length
);

// HELPERS
const getProductId = (product) =>
  product?._id || product?.id || product?.productId;

const normalizeText = (value) =>
  String(value || "").trim().toLowerCase();

const getPrice = (product) =>
  Number(product.price ?? product.sellingPrice ?? 0) || 0;

const isMainCategory = (value) => {
  const normalized = normalizeText(value);

  return (
    departments.some(
      (item) => normalizeText(item) === normalized
    ) ||
    collectionCategories.some(
      (item) => normalizeText(item) === normalized
    ) ||
    ["other", "sale", "new", "bestseller", "best seller"].includes(
      normalized
    )
  );
};

// GET DEPARTMENT
const getDepartment = (product) => {
  const values = [
    product.department,
    product.gender,
    product.audience,
    product.mainCategory,
    product.originalCategory,
    product.category,
  ];

  return (
    departments.find((department) =>
      values.some(
        (value) =>
          normalizeText(value) === normalizeText(department)
      )
    ) || ""
  );
};

// DYNAMIC PRODUCT CATEGORIES
const getCategoryValues = (product) => {
  const text = [
    product.name,
    product.title,
    product.subcategory,
    product.originalSubcategory,
    product.productType,
    product.type,
    product.category,
    product.tags,
    product.tag,
  ]
    .flat(Infinity)
    .filter(Boolean)
    .join(" ")
    .toLowerCase()
    .replace(/[_-]/g, " ");

  const categories = [];

  const add = (label) => {
    if (!categories.includes(label)) categories.push(label);
  };

  const rules = [
    [/baggy\s*(t shirt|tshirt|tee)/, "Baggy Tees"],
    [/oversized\s*(t shirt|tshirt|tee)/, "Oversized Tees"],
    [/polo\s*(t shirt|tshirt|tee)/, "Polo T-Shirts"],
    [/printed\s*(t shirt|tshirt|tee)/, "Printed T-Shirts"],
    [/plain\s*(t shirt|tshirt|tee)/, "Plain T-Shirts"],
    [/graphic\s*(t shirt|tshirt|tee)/, "Graphic T-Shirts"],
    [/(t shirt|tshirt|tee)/, "T-Shirts"],
    [/formal\s*shirt/, "Formal Shirts"],
    [/casual\s*shirt/, "Casual Shirts"],
    [/shirt/, "Shirts"],
    [/hoodie/, "Hoodies"],
    [/sweatshirt/, "Sweatshirts"],
    [/jacket/, "Jackets"],
    [/jeans/, "Jeans"],
    [/trouser|pants/, "Trousers"],
    [/shorts/, "Shorts"],
    [/kurti|kurta/, "Kurtas & Kurtis"],
    [/saree|sari/, "Sarees"],
    [/dress/, "Dresses"],
    [/top/, "Tops"],
    [/skirt/, "Skirts"],
    [/sneaker/, "Sneakers"],
    [/sandals?/, "Sandals"],
    [/heels?/, "Heels"],
    [/flats?/, "Flats"],
    [/boots?/, "Boots"],
    [/handbag/, "Handbags"],
    [/backpack/, "Backpacks"],
    [/wallet/, "Wallets"],
    [/watch/, "Watches"],
    [/perfume|fragrance/, "Perfumes"],
    [/lipstick/, "Lipsticks"],
    [/moisturizer|moisturiser/, "Moisturizers"],
    [/face wash/, "Face Wash"],
  ];

  rules.forEach(([pattern, label]) => {
    if (pattern.test(text)) add(label);
  });

  if (categories.length === 0) {
    const fallbackValues = [
      product.originalSubcategory,
      product.subcategory,
      product.productType,
      product.type,
      product.category,
    ];

    fallbackValues.forEach((value) => {
      if (
        typeof value === "string" &&
        value.trim() &&
        !isMainCategory(value)
      ) {
        const label = value.trim();
        if (!categories.includes(label)) categories.push(label);
      }
    });
  }

  return categories;
};

// DETECT PRODUCT COLORS
const getColorValues = (product) => {
  // Read saved color fields
  const explicitValues = [
    product.color,
    product.colors,
    product.colour,
    product.colours,
    product.variantColor,
    product.colorName,
  ]
    .flat(Infinity)
    .filter((value) => typeof value === "string")
    .flatMap((value) => value.split(/[,/|]/))
    .map((value) => normalizeText(value))
    .filter(Boolean);

  // Read product name, title and description
  const searchableText = normalizeText(
    [
      product.name,
      product.title,
      product.description,
    ].join(" ")
  );

  // Detect known colors in the text
  const detectedColors = colorNames.filter((color) => {
    const escapedColor = color.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    const pattern = new RegExp(
      `(^|[^a-z])${escapedColor}($|[^a-z])`,
      "i"
    );

    return pattern.test(searchableText);
  });

  // Combine explicit and detected colors
  const allColors = [
    ...explicitValues,
    ...detectedColors,
  ];

  const aliases = {
    gray: "grey",
  };

  return [
    ...new Set(
      allColors
        .map((color) => aliases[color] || color)
        .filter((color) => colorMap[color])
    ),
  ];
};

// SEARCHABLE PRODUCT TEXT
const getSearchableText = (product) => {
  const values = [
    product.name,
    product.title,
    product.brand,
    product.description,
    product.category,
    product.subcategory,
    product.originalCategory,
    product.originalSubcategory,
    product.mainCategory,
    product.productType,
    product.type,
    product.tag,
    product.tags,
    product.department,
    product.gender,
    product.audience,
    product.color,
    product.colors,
    product.colour,
    product.colours,
    product.style,
    product.size,
    product.sizes,
  ];

  return values
    .flat(Infinity)
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
};

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const query = searchParams.get("search") || "";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedDepartments, setSelectedDepartments] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);

  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const [sortBy, setSortBy] = useState("relevance");
  const [showFilters, setShowFilters] = useState(false);

  // LOAD PRODUCTS
  useEffect(() => {
    let active = true;

    async function loadProducts() {
      const localProducts = [
        ...(Array.isArray(menProducts) ? menProducts : []),
        ...(Array.isArray(womenProducts) ? womenProducts : []),
        ...(Array.isArray(kidsProducts) ? kidsProducts : []),
      ];

      try {
        const response = await fetch(`${API_URL}/api/products`);

        if (!response.ok) {
          throw new Error("Could not load backend products");
        }

        const data = await response.json();

        const backendProducts = Array.isArray(data)
          ? data
          : Array.isArray(data.products)
            ? data.products
            : [];

        const normalizedBackendProducts = backendProducts.map(
          (product) => {
            const originalCategory = product.category || "";
            const originalSubcategory = product.subcategory || "";

            const isCollectionProduct = collectionCategories.some(
              (category) =>
                normalizeText(category) ===
                normalizeText(originalCategory)
            );

            return {
              ...product,
              originalCategory,
              originalSubcategory,
              mainCategory: isCollectionProduct
                ? originalCategory
                : product.mainCategory || originalCategory,
              category: isCollectionProduct
                ? originalSubcategory || "Other"
                : originalCategory,
              image:
                product.image ||
                product.imageUrl ||
                product.images?.[0] ||
                "",
            };
          }
        );

        const allProducts = [
          ...localProducts,
          ...normalizedBackendProducts,
        ];

        const uniqueProducts = Array.from(
          new Map(
            allProducts.map((product, index) => {
              const id = getProductId(product);
              return [
                id ? String(id) : `no-id-${index}`,
                product,
              ];
            })
          ).values()
        );

        if (active) setProducts(uniqueProducts);
      } catch (error) {
        console.error("Search products error:", error);
        if (active) setProducts(localProducts);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProducts();

    return () => {
      active = false;
    };
  }, []);

  // SEARCH MATCHES
  const matchingProducts = useMemo(() => {
    const term = normalizeText(query);

    if (!term) return [];

    return products.filter((product) =>
      getSearchableText(product).includes(term)
    );
  }, [products, query]);

  // AVAILABLE DEPARTMENTS
  const availableDepartments = useMemo(
    () =>
      departments.filter((department) =>
        matchingProducts.some(
          (product) =>
            normalizeText(getDepartment(product)) ===
            normalizeText(department)
        )
      ),
    [matchingProducts]
  );

  // DEPARTMENT FILTER
  const departmentProducts = useMemo(() => {
    if (selectedDepartments.length === 0) {
      return matchingProducts;
    }

    return matchingProducts.filter((product) =>
      selectedDepartments.includes(getDepartment(product))
    );
  }, [matchingProducts, selectedDepartments]);

  // DYNAMIC CATEGORIES
  const categories = useMemo(() => {
    const values = departmentProducts.flatMap(getCategoryValues);

    return [...new Set(values)].sort((a, b) =>
      a.localeCompare(b)
    );
  }, [departmentProducts]);

  // DYNAMIC COLORS
  const availableColors = useMemo(() => {
    const values = departmentProducts.flatMap(getColorValues);

    return [...new Set(values)].sort((a, b) =>
      a.localeCompare(b)
    );
  }, [departmentProducts]);

  // DYNAMIC PRICE RANGE
  const priceRange = useMemo(() => {
    const prices = matchingProducts
      .map(getPrice)
      .filter((price) => price > 0);

    if (!prices.length) {
      return { min: 0, max: 0 };
    }

    return {
      min: Math.min(...prices),
      max: Math.max(...prices),
    };
  }, [matchingProducts]);

  // FILTER AND SORT
  const results = useMemo(() => {
    let filtered = [...departmentProducts];

    if (selectedCategories.length > 0) {
      filtered = filtered.filter((product) =>
        selectedCategories.some((category) =>
          getCategoryValues(product).includes(category)
        )
      );
    }

    if (selectedColors.length > 0) {
      filtered = filtered.filter((product) =>
        selectedColors.some((color) =>
          getColorValues(product).includes(color)
        )
      );
    }

    if (minPrice !== "") {
      filtered = filtered.filter(
        (product) => getPrice(product) >= Number(minPrice)
      );
    }

    if (maxPrice !== "") {
      filtered = filtered.filter(
        (product) => getPrice(product) <= Number(maxPrice)
      );
    }

    if (sortBy === "low-high") {
      filtered.sort((a, b) => getPrice(a) - getPrice(b));
    }

    if (sortBy === "high-low") {
      filtered.sort((a, b) => getPrice(b) - getPrice(a));
    }

    if (sortBy === "name") {
      filtered.sort((a, b) =>
        String(a.name || a.title || "").localeCompare(
          String(b.name || b.title || "")
        )
      );
    }

    if (sortBy === "newest") {
      filtered.sort((a, b) => {
        const dateA = new Date(
          a.createdAt || a.created_at || a.dateAdded || 0
        ).getTime();

        const dateB = new Date(
          b.createdAt || b.created_at || b.dateAdded || 0
        ).getTime();

        return dateB - dateA;
      });
    }

    return filtered;
  }, [
    departmentProducts,
    selectedCategories,
    selectedColors,
    minPrice,
    maxPrice,
    sortBy,
  ]);

  // RESET WHEN SEARCH CHANGES
  useEffect(() => {
    setSelectedDepartments([]);
    setSelectedCategories([]);
    setSelectedColors([]);
    setMinPrice("");
    setMaxPrice("");
    setSortBy("relevance");
  }, [query]);

  // CLEAR FILTERS
  function clearFilters() {
    setSelectedDepartments([]);
    setSelectedCategories([]);
    setSelectedColors([]);
    setMinPrice("");
    setMaxPrice("");
    setSortBy("relevance");
  }

  // TOGGLE DEPARTMENT
  function toggleDepartment(department) {
    setSelectedDepartments((previous) =>
      previous.includes(department)
        ? previous.filter((item) => item !== department)
        : [...previous, department]
    );

    setSelectedCategories([]);
    setSelectedColors([]);
  }

  // TOGGLE CATEGORY
  function toggleCategory(category) {
    setSelectedCategories((previous) =>
      previous.includes(category)
        ? previous.filter((item) => item !== category)
        : [...previous, category]
    );
  }

  // TOGGLE COLOR
  function toggleColor(color) {
    setSelectedColors((previous) =>
      previous.includes(color)
        ? previous.filter((item) => item !== color)
        : [...previous, color]
    );
  }

  // PRODUCT IMAGE
  function getImage(product) {
    const image =
      product.image ||
      product.imageUrl ||
      product.images?.[0];

    if (!image) {
      return "https://placehold.co/400x400?text=Product";
    }

    return image.startsWith("http")
      ? image
      : `${API_URL}${image.startsWith("/") ? "" : "/"}${image}`;
  }

  // OPEN PRODUCT
  function openProduct(product) {
    const id = getProductId(product);

    if (!id) {
      alert("This product does not have a valid product ID.");
      return;
    }

    navigate(`/product/${id}`, {
      state: {
        product,
        from: "/search",
      },
    });
  }

  // ACTIVE FILTER COUNT
  const activeFilterCount =
    selectedDepartments.length +
    selectedCategories.length +
    selectedColors.length +
    (minPrice !== "" ? 1 : 0) +
    (maxPrice !== "" ? 1 : 0);

  return (
    <main className="search-results-page">
      <div className="search-breadcrumb">HOME / SEARCH</div>

      <div className="search-results-heading">
        <div>
          <p>DISCOVER SOMETHING NEW</p>
          <h1>Search Results</h1>
          <span>
            Results for "{query}" · {results.length} products
          </span>
        </div>
      </div>

      {loading ? (
        <div className="search-empty">Loading products...</div>
      ) : !query.trim() ? (
        <div className="search-empty">
          <h2>What are you looking for?</h2>
          <p>Search for your favourite products.</p>
          <button onClick={() => navigate("/")}>
            Continue Shopping
          </button>
        </div>
      ) : (
        <>
          <div className="search-toolbar">
            <button
              className="mobile-filter-button"
              onClick={() => setShowFilters(true)}
            >
              ☷ Filters
              {activeFilterCount > 0 && (
                <span>{activeFilterCount}</span>
              )}
            </button>

            <p>
              Showing <strong>{results.length}</strong> products
            </p>

            <div className="search-sort">
              <label htmlFor="search-sort-select">Sort by:</label>

              <select
                id="search-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="relevance">Relevance</option>
                <option value="low-high">Price: Low to High</option>
                <option value="high-low">Price: High to Low</option>
                <option value="newest">New Arrivals</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>
          </div>

          {/* ACTIVE FILTER CHIPS */}
          {activeFilterCount > 0 && (
            <div className="search-active-filters">
              <span className="search-active-label">
                Applied filters:
              </span>

              {selectedDepartments.map((item) => (
                <button
                  className="search-filter-chip"
                  key={item}
                  onClick={() =>
                    setSelectedDepartments((previous) =>
                      previous.filter((value) => value !== item)
                    )
                  }
                >
                  {item} <span>×</span>
                </button>
              ))}

              {selectedCategories.map((item) => (
                <button
                  className="search-filter-chip"
                  key={item}
                  onClick={() =>
                    setSelectedCategories((previous) =>
                      previous.filter((value) => value !== item)
                    )
                  }
                >
                  {item} <span>×</span>
                </button>
              ))}

              {selectedColors.map((item) => (
                <button
                  className="search-filter-chip"
                  key={item}
                  onClick={() => toggleColor(item)}
                >
                  {item} <span>×</span>
                </button>
              ))}

              {minPrice !== "" && (
                <button
                  className="search-filter-chip"
                  onClick={() => setMinPrice("")}
                >
                  Min ₹{Number(minPrice).toLocaleString("en-IN")}
                  <span>×</span>
                </button>
              )}

              {maxPrice !== "" && (
                <button
                  className="search-filter-chip"
                  onClick={() => setMaxPrice("")}
                >
                  Max ₹{Number(maxPrice).toLocaleString("en-IN")}
                  <span>×</span>
                </button>
              )}

              <button
                className="search-clear-chips"
                onClick={clearFilters}
              >
                Clear all
              </button>
            </div>
          )}

          <div className="search-layout">
            {/* FILTER SIDEBAR */}
            <aside
              className={`search-filter-sidebar ${
                showFilters ? "show-mobile-filters" : ""
              }`}
            >
              <div className="search-filter-heading">
                <h2>Filters</h2>

                <button type="button" onClick={clearFilters}>
                  Clear All
                </button>

                <button
                  type="button"
                  className="mobile-filter-close"
                  onClick={() => setShowFilters(false)}
                  aria-label="Close filters"
                >
                  ×
                </button>
              </div>

              {/* DEPARTMENT */}
              {availableDepartments.length > 0 && (
                <div className="search-filter-section">
                  <h3>Department</h3>

                  {availableDepartments.map((department) => (
                    <label
                      className="search-filter-option"
                      key={department}
                    >
                      <input
                        type="checkbox"
                        checked={selectedDepartments.includes(department)}
                        onChange={() => toggleDepartment(department)}
                      />
                      <span>{department}</span>
                    </label>
                  ))}
                </div>
              )}

              {/* CATEGORY */}
              <div className="search-filter-section">
                <h3>Category</h3>

                {categories.length > 0 ? (
                  categories.map((category) => (
                    <label
                      className="search-filter-option"
                      key={category}
                    >
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(category)}
                        onChange={() => toggleCategory(category)}
                      />
                      <span>{category}</span>
                    </label>
                  ))
                ) : (
                  <p className="search-filter-muted">
                    No categories available for this search.
                  </p>
                )}
              </div>

              {/* COLOR */}
              <div className="search-filter-section">
                <h3>Color</h3>

                {availableColors.length > 0 ? (
                  <div className="search-color-options">
                    {availableColors.map((color) => (
                      <label
                        className="search-color-option"
                        key={color}
                      >
                        <input
                          type="checkbox"
                          checked={selectedColors.includes(color)}
                          onChange={() => toggleColor(color)}
                        />

                        <span
                          className="search-color-swatch"
                          style={{
                            background: colorMap[color],
                          }}
                        />

                        <span className="search-color-name">
                          {color.charAt(0).toUpperCase() +
                            color.slice(1)}
                        </span>
                      </label>
                    ))}
                  </div>
                ) : (
                  <p className="search-filter-muted">
                    No colors available for this search.
                  </p>
                )}
              </div>

              {/* PRICE */}
              <div className="search-filter-section">
                <h3>Price Range</h3>

                <p className="search-price-range-label">
                  ₹{priceRange.min.toLocaleString("en-IN")} – ₹
                  {priceRange.max.toLocaleString("en-IN")}
                </p>

                <div className="search-price-inputs">
                  <input
                    type="number"
                    min="0"
                    placeholder={`Min ₹${priceRange.min}`}
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                  />

                  <span>–</span>

                  <input
                    type="number"
                    min="0"
                    placeholder={`Max ₹${priceRange.max}`}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                  />
                </div>

                {minPrice !== "" &&
                  maxPrice !== "" &&
                  Number(minPrice) > Number(maxPrice) && (
                    <p className="search-price-error">
                      Minimum price cannot exceed maximum price.
                    </p>
                  )}
              </div>

              <button
                className="search-apply-filters"
                onClick={() => setShowFilters(false)}
              >
                Show {results.length} Products
              </button>
            </aside>

            {/* MOBILE BACKDROP */}
            {showFilters && (
              <div
                className="search-filter-backdrop"
                onClick={() => setShowFilters(false)}
              />
            )}

            {/* PRODUCTS */}
            <section className="search-products-area">
              {results.length === 0 ? (
                <div className="search-empty">
                  <h2>No products found</h2>
                  <p>
                    Try changing your filters or searching for another
                    product.
                  </p>
                  <button onClick={clearFilters}>
                    Clear Filters
                  </button>
                </div>
              ) : (
                <div className="search-product-grid">
                  {results.map((product, index) => {
                    const id = getProductId(product);

                    return (
                      <article
                        className="search-product-card"
                        key={id || index}
                        onClick={() => openProduct(product)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            openProduct(product);
                          }
                        }}
                      >
                        <div className="search-product-image">
                          <img
                            src={getImage(product)}
                            alt={
                              product.name ||
                              product.title ||
                              "Product"
                            }
                            onError={(event) => {
                              event.currentTarget.src =
                                "https://placehold.co/400x400?text=Product";
                            }}
                          />
                        </div>

                        <div className="search-product-info">
                          <p>
                            {getDepartment(product) ||
                              product.mainCategory ||
                              product.originalCategory ||
                              "Collection"}
                          </p>

                          <h3>
                            {product.name ||
                              product.title ||
                              "Product"}
                          </h3>

                          <strong>
                            ₹{getPrice(product).toLocaleString("en-IN")}
                          </strong>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </main>
  );
}

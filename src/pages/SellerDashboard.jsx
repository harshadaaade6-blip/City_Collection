
import "./SellerDashboard.css";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  getToken,
} from "../services/sellerApi";

// COLLECTIONS
const CATEGORY_OPTIONS = [
  "Men",
  "Women",
  "Kids",
  "Perfumes",
  "Beauty & Skincare",
  "Accessories",
  "Bags & Wallets",
  "Footwear",
  "Lifestyle & Home",
];

// SUBCATEGORIES
const SUBCATEGORY_OPTIONS = {
  Men: ["T-Shirts", "Shirts", "Jeans", "Trousers", "Jackets"],
  Women: ["Dresses", "Tops", "Bottoms", "Jeans", "Jackets"],
  Kids: ["Clothing", "T-Shirts", "Dresses", "Shoes", "Accessories"],
  Perfumes: ["Eau de Parfum", "Eau de Toilette", "Body Mist", "Deodorant"],
  "Beauty & Skincare": ["Makeup", "Face Care", "Hair Care", "Body Care"],
  Accessories: ["Watches", "Sunglasses", "Jewellery", "Belts"],
  "Bags & Wallets": ["Handbags", "Backpacks", "Wallets", "Travel Bags"],
  Footwear: ["Sneakers", "Heels", "Sandals", "Formal Shoes", "Boots"],
  "Lifestyle & Home": ["Candles", "Home Decor", "Room Accessories", "Other"],
};

// AVAILABLE SIZES
const AVAILABLE_SIZES = [
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "XXXL",
  "Free Size",
];

// AVAILABLE COLORS
const AVAILABLE_COLORS = [
  "Black",
  "White",
  "Grey",
  "Charcoal",
  "Beige",
  "Cream",
  "Brown",
  "Tan",
  "Camel",
  "Chocolate",
  "Red",
  "Maroon",
  "Pink",
  "Baby Pink",
  "Hot Pink",
  "Purple",
  "Lavender",
  "Blue",
  "Navy Blue",
  "Sky Blue",
  "Teal",
  "Green",
  "Olive Green",
  "Mint Green",
  "Yellow",
  "Mustard",
  "Orange",
  "Peach",
  "Coral",
  "Wine",
  "Multicolor",
];

// AVAILABLE STYLES
const AVAILABLE_STYLES = [
  "Regular Fit",
  "Slim Fit",
  "Relaxed Fit",
  "Oversized",
  "Baggy",
  "Crop Top",
  "Cropped",
  "Straight Fit",
  "Wide Leg",
  "Flared",
  "Skinny Fit",
  "High Waist",
  "Low Waist",
  "Graphic Print",
  "Printed",
  "Plain",
  "Striped",
  "Checked",
  "Floral",
  "Embroidered",
  "Ribbed",
  "Knitted",
  "Puffer",
  "Vintage",
  "Casual",
  "Formal",
];

// EMPTY FORM
const emptyForm = {
  name: "",
  description: "",
  price: "",
  category: "Men",
  subcategory: "T-Shirts",
  stock: "",
  colors: [],
  sizes: [],
  style: [],
  tag: "",
  imageUrl: "",
};

const API_ORIGIN = "http://localhost:5000";

// IMAGE URL HELPER
function imageSrc(image) {
  if (!image) return "";
  if (image.startsWith("http")) return image;
  return `${API_ORIGIN}${image}`;
}

// NORMALIZE OLD AND NEW PRODUCT VALUES
function toArray(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  if (typeof value === "string" && value.trim()) {
    try {
      const parsed = JSON.parse(value);

      if (Array.isArray(parsed)) {
        return parsed.map((item) => String(item).trim()).filter(Boolean);
      }
    } catch {
      // Old products may contain comma-separated values.
    }

    return value.split(",").map((item) => item.trim()).filter(Boolean);
  }

  return [];
}

export default function SellerDashboard() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ ...emptyForm });
  const [imageFile, setImageFile] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // CHECK LOGIN
  useEffect(() => {
    if (!getToken()) {
      navigate("/seller/login", { replace: true });
      return;
    }

    loadProducts();
  }, []);

  // LOAD PRODUCTS
  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await getProducts();
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Unable to load products.");
    } finally {
      setLoading(false);
    }
  };

  // OPEN ADD FORM
  const openAddForm = () => {
    setForm({ ...emptyForm });
    setImageFile(null);
    setEditingId(null);
    setShowForm(true);
    setMessage("");
    setError("");
  };

  // OPEN EDIT FORM
  const openEditForm = (product) => {
    setForm({
      name: product.name || "",
      description: product.description || "",
      price: product.price ?? "",
      category: product.category || "Men",
      subcategory: product.subcategory || "",
      stock: product.stock ?? "",
      colors: toArray(product.colors ?? product.color),
      sizes: toArray(product.sizes ?? product.size),
      style: toArray(product.style),
      tag: product.tag || "",
      imageUrl: product.image || "",
    });

    setImageFile(null);
    setEditingId(product.id);
    setShowForm(true);
    setMessage("");
    setError("");
  };

  // HANDLE NORMAL INPUTS
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "category") {
      const subcategories = SUBCATEGORY_OPTIONS[value] || ["Other"];

      setForm((prev) => ({
        ...prev,
        category: value,
        subcategory: subcategories[0],
      }));

      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // HANDLE MULTI-SELECT CHECKBOXES
  const handleMultiSelect = (field, value) => {
    setForm((prev) => {
      const currentValues = prev[field] || [];

      const updatedValues = currentValues.includes(value)
        ? currentValues.filter((item) => item !== value)
        : [...currentValues, value];

      return {
        ...prev,
        [field]: updatedValues,
      };
    });
  };

  // ADD OR UPDATE PRODUCT
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!form.name.trim()) {
      setError("Please enter a product name.");
      return;
    }

    if (Number(form.price) <= 0 || !Number.isFinite(Number(form.price))) {
      setError("Please enter a valid price.");
      return;
    }

    if (Number(form.stock) < 0 || !Number.isFinite(Number(form.stock))) {
      setError("Please enter a valid stock quantity.");
      return;
    }

    try {
      setSaving(true);

      const formData = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          formData.append(key, JSON.stringify(value));
        } else {
          formData.append(key, value);
        }
      });

      if (imageFile) {
        formData.append("image", imageFile);
      }

      if (editingId) {
        await updateProduct(editingId, formData);
        setMessage("Product updated successfully!");
      } else {
        await addProduct(formData);
        setMessage("Product added successfully!");
      }

      setForm({ ...emptyForm });
      setImageFile(null);
      setEditingId(null);
      setShowForm(false);

      await loadProducts();
    } catch (err) {
      setError(err.message || "Unable to save product.");
    } finally {
      setSaving(false);
    }
  };

  // DELETE PRODUCT
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    try {
      await deleteProduct(id);
      setMessage("Product deleted successfully!");
      setError("");
      await loadProducts();
    } catch (err) {
      setError(err.message || "Unable to delete product.");
    }
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("sellerToken");
    localStorage.removeItem("sellerName");
    navigate("/seller/login", { replace: true });
  };

  // SEARCH
  const filteredProducts = products.filter((product) =>
    product.name?.toLowerCase().includes(search.toLowerCase())
  );

  // TOTAL STOCK
  const totalStock = products.reduce(
    (sum, product) => sum + Number(product.stock || 0),
    0
  );

  // INVENTORY VALUE
  const totalValue = products.reduce(
    (sum, product) =>
      sum + Number(product.price || 0) * Number(product.stock || 0),
    0
  );

  // SUBCATEGORIES
  const currentSubcategories =
    SUBCATEGORY_OPTIONS[form.category] || ["Other"];

  const availableSubcategories =
    form.subcategory &&
    !currentSubcategories.includes(form.subcategory)
      ? [...currentSubcategories, form.subcategory]
      : currentSubcategories;

  // REUSABLE MULTI-SELECT FIELD
  const renderMultiSelect = (field, options) => (
    <div className="seller-choice-list">
      {options.map((option) => (
        <label className="seller-choice-item" key={option}>
          <input
            type="checkbox"
            checked={form[field].includes(option)}
            onChange={() => handleMultiSelect(field, option)}
          />
          <span>{option}</span>
        </label>
      ))}
    </div>
  );

  return (
    <div className="seller-dashboard">
      {/* SIDEBAR */}
      <aside className="seller-sidebar">
        <div className="seller-sidebar-logo">
          CITY
          <span> COLLECTION</span>
        </div>

        <p className="seller-sidebar-label">MENU</p>

        <button className="seller-side-link active">
          📦 Products
        </button>

        <button
          className="seller-side-link"
          onClick={() => navigate("/")}
        >
          🏠 View Store
        </button>

        <button
          className="seller-side-link seller-logout"
          onClick={handleLogout}
        >
          ↪ Logout
        </button>
      </aside>

      {/* MAIN */}
      <main className="seller-main">
        <header className="seller-topbar">
          <div>
            <p>SELLER PANEL</p>
            <h1>Product Management</h1>
          </div>

          <div className="seller-profile">
            <div className="seller-avatar">S</div>
            <span>{localStorage.getItem("sellerName") || "Seller"}</span>
          </div>
        </header>

        {/* MESSAGES */}
        {message && <div className="seller-success">{message}</div>}
        {error && <div className="seller-error">{error}</div>}

        {/* STATISTICS */}
        <section className="seller-stats">
          <div className="seller-stat-card">
            <span>Total Products</span>
            <h2>{products.length}</h2>
            <p>Products in your store</p>
          </div>

          <div className="seller-stat-card">
            <span>Total Stock</span>
            <h2>{totalStock}</h2>
            <p>Units available</p>
          </div>

          <div className="seller-stat-card">
            <span>Inventory Value</span>
            <h2>₹{totalValue.toLocaleString("en-IN")}</h2>
            <p>Price × stock</p>
          </div>
        </section>

        {/* PRODUCTS */}
        <section className="seller-products-section">
          <div className="seller-products-toolbar">
            <div>
              <h2>Your Products</h2>
              <p>Manage your lifestyle store inventory</p>
            </div>

            <button
              className="seller-add-product"
              onClick={openAddForm}
            >
              + Add Product
            </button>
          </div>

          {/* SEARCH */}
          <input
            className="seller-search"
            type="search"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {/* ADD / EDIT FORM */}
          {showForm && (
            <div className="seller-form-card">
              <h2>{editingId ? "Edit Product" : "Add New Product"}</h2>

              <form onSubmit={handleSubmit}>
                <div className="seller-form-grid">
                  {/* NAME */}
                  <div className="seller-form-group">
                    <label>Product Name *</label>
                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="e.g. Oversized T-shirt"
                      required
                    />
                  </div>

                  {/* PRICE */}
                  <div className="seller-form-group">
                    <label>Price (₹) *</label>
                    <input
                      name="price"
                      type="number"
                      min="1"
                      value={form.price}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  {/* COLLECTION */}
                  <div className="seller-form-group">
                    <label>Collection *</label>
                    <select
                      name="category"
                      value={form.category}
                      onChange={handleChange}
                      required
                    >
                      {CATEGORY_OPTIONS.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* SUBCATEGORY */}
                  <div className="seller-form-group">
                    <label>Subcategory</label>
                    <select
                      name="subcategory"
                      value={form.subcategory}
                      onChange={handleChange}
                    >
                      {availableSubcategories.map((subcategory) => (
                        <option key={subcategory} value={subcategory}>
                          {subcategory}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* STYLE */}
                  <div className="seller-form-group seller-full-width">
                    <label>Style / Fit</label>
                    <p className="seller-field-hint">
                      Select all styles that describe this product.
                    </p>
                    {renderMultiSelect("style", AVAILABLE_STYLES)}
                  </div>

                  {/* COLORS */}
                  <div className="seller-form-group seller-full-width">
                    <label>Available Colors</label>
                    <p className="seller-field-hint">
                      Select every color available for this product.
                    </p>
                    {renderMultiSelect("colors", AVAILABLE_COLORS)}
                  </div>

                  {/* SIZES */}
                  <div className="seller-form-group seller-full-width">
                    <label>Available Sizes</label>
                    <p className="seller-field-hint">
                      Select all available sizes. Leave blank if the product
                      does not have sizes.
                    </p>
                    {renderMultiSelect("sizes", AVAILABLE_SIZES)}
                  </div>

                  {/* STOCK */}
                  <div className="seller-form-group">
                    <label>Stock Quantity *</label>
                    <input
                      name="stock"
                      type="number"
                      min="0"
                      value={form.stock}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  {/* TAG */}
                  <div className="seller-form-group">
                    <label>Product Tag</label>
                    <select
                      name="tag"
                      value={form.tag}
                      onChange={handleChange}
                    >
                      <option value="">No tag</option>
                      <option value="NEW">NEW</option>
                      <option value="BESTSELLER">BESTSELLER</option>
                      <option value="TRENDING">TRENDING</option>
                      <option value="SALE">SALE</option>
                    </select>
                  </div>
                </div>

                {/* DESCRIPTION */}
                <div className="seller-form-group">
                  <label>Description</label>
                  <textarea
                    name="description"
                    rows="4"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe your product..."
                  />
                </div>

                {/* IMAGE UPLOAD */}
                <div className="seller-form-group">
                  <label>Upload Product Image</label>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) =>
                      setImageFile(e.target.files?.[0] || null)
                    }
                  />
                  <small>JPG, PNG or WEBP — maximum 3 MB.</small>
                </div>

                {/* IMAGE URL */}
                <div className="seller-form-group">
                  <label>Or paste an image URL</label>
                  <input
                    name="imageUrl"
                    value={form.imageUrl}
                    onChange={handleChange}
                    placeholder="https://example.com/product.jpg"
                  />
                </div>

                {imageFile && (
                  <p className="seller-file-selected">
                    Selected: {imageFile.name}
                  </p>
                )}

                {/* IMAGE PREVIEW */}
                {form.imageUrl && !imageFile && (
                  <img
                    src={imageSrc(form.imageUrl)}
                    alt="Product preview"
                    className="seller-preview-image"
                  />
                )}

                {/* BUTTONS */}
                <div className="seller-form-actions">
                  <button
                    type="submit"
                    className="seller-save-btn"
                    disabled={saving}
                  >
                    {saving
                      ? "SAVING..."
                      : editingId
                        ? "UPDATE PRODUCT"
                        : "SAVE PRODUCT"}
                  </button>

                  <button
                    type="button"
                    className="seller-cancel-btn"
                    onClick={() => {
                      setShowForm(false);
                      setError("");
                    }}
                  >
                    CANCEL
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* PRODUCT TABLE */}
          {loading ? (
            <p className="seller-loading">Loading products...</p>
          ) : filteredProducts.length === 0 ? (
            <div className="seller-empty">
              <h3>No products found</h3>
              <p>Add your first product to get started.</p>
            </div>
          ) : (
            <div className="seller-table-wrapper">
              <table className="seller-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Tag</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredProducts.map((product) => {
                    const productStyles = toArray(product.style);
                    const productColors = toArray(
                      product.colors ?? product.color
                    );
                    const productSizes = toArray(
                      product.sizes ?? product.size
                    );

                    return (
                      <tr key={product.id}>
                        <td>
                          <div className="seller-table-product">
                            {product.image ? (
                              <img
                                src={imageSrc(product.image)}
                                alt={product.name}
                              />
                            ) : (
                              <div className="seller-no-image">
                                No image
                              </div>
                            )}
                            <span>{product.name}</span>
                          </div>
                        </td>

                        <td>
                          {product.category}
                          {product.subcategory
                            ? ` / ${product.subcategory}`
                            : ""}

                          {(productStyles.length ||
                            productColors.length ||
                            productSizes.length) > 0 && (
                            <small
                              style={{
                                display: "block",
                                marginTop: "5px",
                                color: "#888",
                              }}
                            >
                              {[
                                productStyles.join(", "),
                                productColors.join(", "),
                                productSizes.join(", "),
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </small>
                          )}
                        </td>

                        <td>
                          ₹{Number(product.price).toLocaleString("en-IN")}
                        </td>

                        <td>{product.stock}</td>
                        <td>{product.tag || "—"}</td>

                        <td>
                          <div className="seller-action-buttons">
                            <button onClick={() => openEditForm(product)}>
                              Edit
                            </button>

                            <button
                              className="delete"
                              onClick={() => handleDelete(product.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

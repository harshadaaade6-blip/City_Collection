import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  getToken,
} from "../services/sellerApi";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  category: "Men",
  subcategory: "T-Shirts",
  stock: "",
  tag: "",
  imageUrl: "",
};

const API_ORIGIN = "http://localhost:5000";

function imageSrc(image) {
  if (!image) return "";

  if (image.startsWith("http")) return image;

  return `${API_ORIGIN}${image}`;
}

export default function SellerDashboard() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!getToken()) {
      navigate("/seller/login");
      return;
    }

    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await getProducts();
      setProducts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const openAddForm = () => {
    setForm(emptyForm);
    setImageFile(null);
    setEditingId(null);
    setShowForm(true);
    setMessage("");
    setError("");
  };

  const openEditForm = (product) => {
    setForm({
      name: product.name,
      description: product.description || "",
      price: product.price,
      category: product.category,
      subcategory: product.subcategory || "",
      stock: product.stock,
      tag: product.tag || "",
      imageUrl: product.image || "",
    });

    setImageFile(null);
    setEditingId(product.id);
    setShowForm(true);
    setMessage("");
    setError("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    try {
      const formData = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        if (key === "imageUrl") {
          formData.append("imageUrl", value);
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

      setForm(emptyForm);
      setImageFile(null);
      setEditingId(null);
      setShowForm(false);

      await loadProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?",
    );

    if (!confirmed) return;

    try {
      await deleteProduct(id);
      setMessage("Product deleted successfully!");
      await loadProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("sellerToken");
    localStorage.removeItem("sellerName");

    navigate("/seller/login");
  };

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase()),
  );

  const totalStock = products.reduce(
    (sum, product) => sum + Number(product.stock || 0),
    0,
  );

  const totalValue = products.reduce(
    (sum, product) =>
      sum + Number(product.price || 0) * Number(product.stock || 0),
    0,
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

        <button className="seller-side-link active">📦 Products</button>

        <button className="seller-side-link" onClick={() => navigate("/")}>
          🏠 View Store
        </button>

        <button
          className="seller-side-link seller-logout"
          onClick={handleLogout}
        >
          ↪ Logout
        </button>
      </aside>

      {/* MAIN CONTENT */}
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

        {/* STATS */}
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

        {/* PRODUCT TOOLBAR */}
        <section className="seller-products-section">
          <div className="seller-products-toolbar">
            <div>
              <h2>Your Products</h2>
              <p>Manage your clothing inventory</p>
            </div>

            <button className="seller-add-product" onClick={openAddForm}>
              + Add Product
            </button>
          </div>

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

                  <div className="seller-form-group">
                    <label>Collection *</label>
                    <select
                      name="category"
                      value={form.category}
                      onChange={handleChange}
                      required
                    >
                      <option value="Men">Men</option>
                      <option value="Women">Women</option>
                      <option value="Kids">Kids</option>
                    </select>
                  </div>

                  <div className="seller-form-group">
                    <label>Subcategory</label>
                    <select
                      name="subcategory"
                      value={form.subcategory}
                      onChange={handleChange}
                    >
                      <option>T-Shirts</option>
                      <option>Shirts</option>
                      <option>Jeans</option>
                      <option>Trousers</option>
                      <option>Jackets</option>
                      <option>Dresses</option>
                      <option>Tops</option>
                      <option>Bottoms</option>
                      <option>Accessories</option>
                      <option>Other</option>
                    </select>
                  </div>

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

                  <div className="seller-form-group">
                    <label>Product Tag</label>
                    <select name="tag" value={form.tag} onChange={handleChange}>
                      <option value="">No tag</option>
                      <option value="NEW">NEW</option>
                      <option value="BESTSELLER">BESTSELLER</option>
                      <option value="TRENDING">TRENDING</option>
                      <option value="SALE">SALE</option>
                    </select>
                  </div>
                </div>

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

                <div className="seller-form-group">
                  <label>Upload Product Image</label>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  />
                  <small>JPG, PNG or WEBP — maximum 3 MB.</small>
                </div>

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

                {form.imageUrl && !imageFile && (
                  <img
                    src={imageSrc(form.imageUrl)}
                    alt="Product preview"
                    className="seller-preview-image"
                  />
                )}

                <div className="seller-form-actions">
                  <button type="submit" className="seller-save-btn">
                    {editingId ? "UPDATE PRODUCT" : "SAVE PRODUCT"}
                  </button>

                  <button
                    type="button"
                    className="seller-cancel-btn"
                    onClick={() => setShowForm(false)}
                  >
                    CANCEL
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* PRODUCTS TABLE */}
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
                  {filteredProducts.map((product) => (
                    <tr key={product.id}>
                      <td>
                        <div className="seller-table-product">
                          {product.image ? (
                            <img
                              src={imageSrc(product.image)}
                              alt={product.name}
                            />
                          ) : (
                            <div className="seller-no-image">No image</div>
                          )}

                          <span>{product.name}</span>
                        </div>
                      </td>

                      <td>
                        {product.category}
                        {product.subcategory ? ` / ${product.subcategory}` : ""}
                      </td>

                      <td>₹{Number(product.price).toLocaleString("en-IN")}</td>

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
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

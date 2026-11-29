
import { useEffect, useState } from "react";

// API Configuration
const API_URL = (
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000/api/products/"
).replace(/\/?$/, "/");

const LOGIN_URL = new URL("../login/", API_URL).toString();
const LOGOUT_URL = new URL("../logout/", API_URL).toString();

const emptyForm = {
  name: "",
  category: "",
  price: "",
  quantity: "",
};

function App() {
  // Authentication
  const [token, setToken] = useState(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Inventory
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // UI
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // ===================================
  // LOGIN
  // ===================================

  async function handleLogin(event) {
    event.preventDefault();

    if (loggingIn) return;

    setLoggingIn(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(LOGIN_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
        }),
      });

      if (!response.ok) {
        throw new Error("Invalid username or password");
      }

      const data = await response.json();

      if (!data.token) {
        throw new Error("Authentication token not received");
      }

      setPassword("");
      setProducts([]);
      setLoading(true);
      setToken(data.token);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoggingIn(false);
    }
  }

  // ===================================
  // LOGOUT - SERVER TOKEN REVOCATION
  // ===================================

  async function handleLogout() {
    if (loggingOut || saving || deletingId !== null) {
      return;
    }

    setLoggingOut(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(LOGOUT_URL, {
        method: "POST",
        headers: {
          Authorization: `Token ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Logout failed. Please try again.");
      }

      // Clear authentication
      setToken(null);
      setUsername("");
      setPassword("");

      // Clear inventory state
      setProducts([]);
      setForm(emptyForm);
      setEditingId(null);
      setDeletingId(null);

      // Reset UI
      setSearch("");
      setError("");
      setMessage("");
      setLoading(false);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoggingOut(false);
    }
  }

  // ===================================
  // FETCH PRODUCTS - GET
  // ===================================

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();

    async function getProducts() {
      try {
        const response = await fetch(API_URL, {
          headers: {
            Authorization: `Token ${token}`,
          },
          signal: controller.signal,
        });

        if (!response.ok) {
          if (response.status === 403) {
            throw new Error(
              "You do not have permission to view inventory."
            );
          }

          throw new Error("Failed to load products");
        }

        const data = await response.json();

        if (!controller.signal.aborted) {
          setProducts(data);
        }

      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    getProducts();

    return () => {
      controller.abort();
    };
  }, [token]);

  // ===================================
  // HANDLE FORM INPUT
  // ===================================

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // ===================================
  // ADD / UPDATE PRODUCT
  // ===================================

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving || deletingId !== null || loading) {
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    const isEditing = editingId !== null;

    const url = isEditing
      ? `${API_URL}${editingId}/`
      : API_URL;

    try {
      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify({
          ...form,
          quantity: Number(form.quantity),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to save product");
      }

      const savedProduct = await response.json();

      if (isEditing) {
        setProducts((previous) =>
          previous.map((product) =>
            product.id === editingId
              ? savedProduct
              : product
          )
        );
      } else {
        setProducts((previous) => [
          ...previous,
          savedProduct,
        ]);
      }

      setForm(emptyForm);
      setEditingId(null);

      setMessage(
        isEditing
          ? "Product updated successfully!"
          : "Product added successfully!"
      );

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  // ===================================
  // EDIT PRODUCT
  // ===================================

  function handleEdit(product) {
    setEditingId(product.id);

    setForm({
      name: product.name,
      category: product.category,
      price: product.price,
      quantity: String(product.quantity),
    });

    setError("");
    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // ===================================
  // CANCEL EDIT
  // ===================================

  function handleCancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setMessage("");
  }

  // ===================================
  // DELETE PRODUCT
  // ===================================

  async function handleDelete(product) {
    if (deletingId !== null || saving || loading) {
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${product.name}?`
    );

    if (!confirmed) return;

    setDeletingId(product.id);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}${product.id}/`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Token ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete product");
      }

      setProducts((previous) =>
        previous.filter(
          (item) => item.id !== product.id
        )
      );

      if (editingId === product.id) {
        setEditingId(null);
        setForm(emptyForm);
      }

      setMessage("Product deleted successfully!");

    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  // ===================================
  // SEARCH
  // ===================================

  const filteredProducts = products.filter((product) =>
    product.name
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );

  // ===================================
  // DASHBOARD STATISTICS
  // ===================================

  const totalProducts = products.length;

  const totalStock = products.reduce(
    (total, product) =>
      total + Number(product.quantity),
    0
  );

  const lowStock = products.filter(
    (product) => Number(product.quantity) <= 5
  ).length;

  // ===================================
  // LOGIN PAGE
  // ===================================

  if (!token) {
    return (
      <div
        className="container py-5"
        style={{ maxWidth: "450px" }}
      >
        <div className="card shadow-sm">
          <div className="card-body p-4">

            <h3 className="text-center mb-2">
              Mini Inventory Manager
            </h3>

            <p className="text-center text-muted mb-4">
              Login to manage your inventory
            </p>

            {error && (
              <div className="alert alert-danger">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin}>

              <div className="mb-3">
                <label
                  className="form-label"
                  htmlFor="username"
                >
                  Username
                </label>

                <input
                  id="username"
                  type="text"
                  className="form-control"
                  value={username}
                  onChange={(e) =>
                    setUsername(e.target.value)
                  }
                  autoComplete="username"
                  required
                />
              </div>

              <div className="mb-3">
                <label
                  className="form-label"
                  htmlFor="password"
                >
                  Password
                </label>

                <input
                  id="password"
                  type="password"
                  className="form-control"
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  autoComplete="current-password"
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100"
                disabled={loggingIn}
              >
                {loggingIn
                  ? "Logging in..."
                  : "Login"}
              </button>

            </form>
          </div>
        </div>
      </div>
    );
  }

  // ===================================
  // MAIN INVENTORY DASHBOARD
  // ===================================

  return (
    <div className="container py-5">

      {/* HEADER */}

      <div className="d-flex justify-content-between align-items-center mb-4 gap-3">
        <div>
          <h2>Mini Inventory Manager</h2>

          <p className="text-muted mb-0">
            Django + React Full Stack Project
          </p>
        </div>

        <button
          className="btn btn-outline-danger"
          onClick={handleLogout}
          disabled={
            loggingOut ||
            saving ||
            deletingId !== null
          }
        >
          {loggingOut
            ? "Logging out..."
            : "Logout"}
        </button>
      </div>

      {/* ERROR AND SUCCESS MESSAGES */}

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {message && (
        <div className="alert alert-success">
          {message}
        </div>
      )}

      {/* DASHBOARD STATISTICS */}

      <div className="row g-3 mb-4">

        <div className="col-md-4">
          <div className="card shadow-sm h-100">
            <div className="card-body">
              <h6 className="text-muted">
                Total Products
              </h6>

              <h2 className="text-primary">
                {totalProducts}
              </h2>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm h-100">
            <div className="card-body">
              <h6 className="text-muted">
                Total Stock Units
              </h6>

              <h2 className="text-success">
                {totalStock}
              </h2>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card shadow-sm h-100">
            <div className="card-body">
              <h6 className="text-muted">
                Low Stock Products
              </h6>

              <h2 className="text-danger">
                {lowStock}
              </h2>
            </div>
          </div>
        </div>

      </div>

      {/* ADD / EDIT PRODUCT FORM */}

      <div className="card shadow-sm mb-4">
        <div className="card-body">

          <h5 className="mb-3">
            {editingId !== null
              ? "Edit Product"
              : "Add New Product"}
          </h5>

          <form onSubmit={handleSubmit}>

            <div className="row g-3">

              <div className="col-md-6">
                <label className="form-label">
                  Product Name
                </label>

                <input
                  className="form-control"
                  type="text"
                  name="name"
                  placeholder="Enter product name"
                  value={form.name}
                  onChange={handleChange}
                  maxLength={100}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">
                  Category
                </label>

                <input
                  className="form-control"
                  type="text"
                  name="category"
                  placeholder="Enter category"
                  value={form.category}
                  onChange={handleChange}
                  maxLength={100}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">
                  Price
                </label>

                <input
                  className="form-control"
                  type="number"
                  name="price"
                  placeholder="Enter price"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">
                  Quantity
                </label>

                <input
                  className="form-control"
                  type="number"
                  name="quantity"
                  placeholder="Enter quantity"
                  min="0"
                  step="1"
                  value={form.quantity}
                  onChange={handleChange}
                  required
                />
              </div>

            </div>

            <div className="d-flex gap-2 mt-3">

              <button
                className="btn btn-primary"
                type="submit"
                disabled={
                  saving ||
                  loading ||
                  deletingId !== null
                }
              >
                {saving
                  ? "Saving..."
                  : editingId !== null
                    ? "Update Product"
                    : "Add Product"}
              </button>

              {editingId !== null && (
                <button
                  className="btn btn-secondary"
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={saving}
                >
                  Cancel
                </button>
              )}

            </div>

          </form>
        </div>
      </div>

      {/* PRODUCT INVENTORY */}

      <div className="card shadow-sm">
        <div className="card-body">

          <h5 className="mb-3">
            Product Inventory
          </h5>

          {/* SEARCH */}

          <div className="mb-3">
            <input
              type="search"
              className="form-control"
              placeholder="Search products by name..."
              aria-label="Search products"
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />
          </div>

          {loading && (
            <p className="text-muted">
              Loading products...
            </p>
          )}

          {!loading && (
            <div className="table-responsive">

              <table className="table table-bordered table-hover align-middle">

                <thead className="table-dark">
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Quantity</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredProducts.map((product) => (
                    <tr key={product.id}>

                      <td>{product.id}</td>
                      <td>{product.name}</td>
                      <td>{product.category}</td>
                      <td>{product.price}</td>
                      <td>{product.quantity}</td>

                      <td>
                        <div className="d-flex gap-2">

                          <button
                            className="btn btn-warning btn-sm"
                            type="button"
                            onClick={() =>
                              handleEdit(product)
                            }
                            disabled={
                              deletingId !== null ||
                              saving ||
                              loading
                            }
                          >
                            Edit
                          </button>

                          <button
                            className="btn btn-danger btn-sm"
                            type="button"
                            onClick={() =>
                              handleDelete(product)
                            }
                            disabled={
                              deletingId !== null ||
                              saving ||
                              loading
                            }
                          >
                            {deletingId === product.id
                              ? "Deleting..."
                              : "Delete"}
                          </button>

                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>

              {filteredProducts.length === 0 && (
                <p className="text-center text-muted mt-3">
                  {error
                    ? "Unable to display products."
                    : search
                      ? "No matching products found."
                      : "No products found."}
                </p>
              )}

            </div>
          )}

        </div>
      </div>

    </div>
  );
}

export default App;

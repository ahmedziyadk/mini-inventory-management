
import { useEffect, useState } from "react";

const API_URL = "http://127.0.0.1:8000/api/products/";

const emptyForm = {
  name: "",
  category: "",
  price: "",
  quantity: "",
};

function App() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null); 
  const [search, setSearch] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function getProducts() {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Failed to load products");
        }

        const data = await response.json();

        if (!cancelled) {
          setProducts(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    getProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  
async function handleSubmit(event) {
  event.preventDefault();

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



  function handleEdit(product) {
  setEditingId(product.id);

  setForm({
    name: product.name,
    category: product.category,
    price: product.price,
    quantity: product.quantity,
  });

  setError("");
  setMessage("");
}






async function handleDelete(product) {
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
      }
    );

    if (!response.ok) {
      throw new Error("Failed to delete product");
    }

    setProducts((previous) =>
      previous.filter((item) => item.id !== product.id)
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


const filteredProducts = products.filter((product) =>
  product.name.toLowerCase().includes(search.toLowerCase())
);



const totalProducts = products.length;

const totalStock = products.reduce(
  (total, product) => total + Number(product.quantity),
  0
);

const lowStock = products.filter(
  (product) => Number(product.quantity) <= 5
).length;


  return (
    <div className="container py-5">
      <h2>Mini Inventory Manager</h2>
      <p className="text-muted">
        Django + React Full Stack Project
      </p>

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      {message && (
        <div className="alert alert-success">{message}</div>
      )}

      <div className="card shadow-sm my-4">
        <div className="card-body">
          <h5>
  {editingId !== null
    ? "Edit Product"
    : "Add New Product"}
</h5>



<div className="row g-3 my-4">
  <div className="col-md-4">
    <div className="card shadow-sm">
      <div className="card-body">
        <h6>Total Products</h6>
        <h3>{totalProducts}</h3>
      </div>
    </div>
  </div>

  <div className="col-md-4">
    <div className="card shadow-sm">
      <div className="card-body">
        <h6>Total Stock Units</h6>
        <h3>{totalStock}</h3>
      </div>
    </div>
  </div>

  <div className="col-md-4">
    <div className="card shadow-sm">
      <div className="card-body">
        <h6>Low Stock Products</h6>
        <h3 className="text-danger">{lowStock}</h3>
      </div>
    </div>
  </div>
</div>


          <form onSubmit={handleSubmit}>
            <div className="row g-3 mt-1">
              <div className="col-md-6">
                <input
                  className="form-control"
                  type="text"
                  name="name"
                  placeholder="Product Name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <input
                  className="form-control"
                  type="text"
                  name="category"
                  placeholder="Category"
                  value={form.category}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <input
                  className="form-control"
                  type="number"
                  name="price"
                  placeholder="Price"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <input
                  className="form-control"
                  type="number"
                  name="quantity"
                  placeholder="Quantity"
                  min="0"
                  step="1"
                  value={form.quantity}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <button
  className="btn btn-primary mt-3"
  type="submit"
  disabled={saving}
>
  {saving
    ? "Saving..."
    : editingId !== null
      ? "Update Product"
      : "Add Product"}
</button>
          </form>
        </div>
      </div>


      <div className="mb-3">
  <input
    type="text"
    className="form-control"
    placeholder="Search products..."
    value={search}
    onChange={(e) => setSearch(e.target.value)}
  />
</div>

      <div className="card shadow-sm">
        <div className="card-body">
          <h5>Product Inventory</h5>

          {loading && <p>Loading products...</p>}

          {!loading && (
            <div className="table-responsive">
              <table className="table table-bordered mt-3">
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
      onClick={() => handleEdit(product)}
      disabled={deletingId !== null || saving}
    >
      Edit
    </button>

    <button
      className="btn btn-danger btn-sm"
      onClick={() => handleDelete(product)}
      disabled={deletingId !== null || saving}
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

              {products.length === 0 && (
                <p>No products found.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;

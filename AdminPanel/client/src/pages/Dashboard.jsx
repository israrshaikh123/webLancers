import { useEffect, useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";
const initialForm = {
  name: "",
  price: "",
  qty: "",
  description: "",
  image: "",
};

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [form, setForm] = useState(initialForm);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [meRes, productsRes] = await Promise.allSettled([
          api.get("/users/me"),
          api.get("/products"),
        ]);

        if (meRes.status === "fulfilled") {
          const u =
            meRes.value.data.user || meRes.value.data.data || meRes.value.data;
          setCurrentUser(u);
        } else if (meRes.reason?.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login", { replace: true });
          return;
        }

        if (productsRes.status === "fulfilled") {
          const list = Array.isArray(productsRes.value.data)
            ? productsRes.value.data
            : productsRes.value.data.data ||
              productsRes.value.data.products ||
              [];
          setProducts(list);
        } else {
          setError(
            productsRes.reason?.response?.data?.message ||
              "Failed to load products",
          );
        }
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, [navigate]);
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);

    try {
      const payload = {
        name: form.name,
        price: Number(form.price),
        qty: Number(form.qty),
        description: form.description,
        image: form.image,
      };

      if (editingId) {
        const res = await api.put(`/products/${editingId}`, payload);
        const updated = res.data.data || res.data.product || res.data;
        setProducts((prev) =>
          prev.map((item) =>
            (item._id || item.id) === editingId ? updated : item,
          ),
        );
        setEditingId(null);
        setForm(initialForm);
      } else {
        const res = await api.post("/products", payload);
        const created = res.data.data || res.data.product || res.data;
        setProducts((prev) => [created, ...prev]);
        setForm(initialForm);
      }
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to save product");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    setError("");
    try {
      await api.delete(`/products/${id}`);
      setProducts((prev) =>
        prev.filter((item) => (item._id || item.id) !== id),
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete product");
    }
  };

  const handleEditClick = (item) => {
    setFormError("");
    setEditingId(item._id || item.id);
    setForm({
      name: item.name || "",
      price: item.price ?? "",
      qty: item.qty ?? "",
      description: item.description || "",
      image: item.image || "",
    });
  };

  const handleCancelEdit = () => {
    setFormError("");
    setEditingId(null);
    setForm(initialForm);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  if (loading) {
    return <p>Loading products...</p>;
  }

  return (
    <div className="dashboard-container">
      <header className="topbar">
        <div>
          <h1>MERN Admin Panel</h1>
          {currentUser && (
            <p className="user-meta">
              Signed in as <strong>{currentUser.name}</strong> (
              {currentUser.email})
            </p>
          )}
        </div>
        <button type="button" className="btn btn-danger" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <section className="card">
        <h2>{editingId ? "Edit Product" : "Add New Product"}</h2>
        {formError && <div className="error-box">{formError}</div>}

        <form onSubmit={handleSubmitProduct}>
          <div className="product-form-grid">
            <div className="form-group">
              <label>Product Name</label>
              <input
                type="text"
                name="name"
                placeholder="e.g. Wireless Mouse"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Price</label>
              <input
                type="number"
                name="price"
                min="0"
                step="any"
                placeholder="0.00"
                value={form.price}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Quantity</label>
              <input
                type="number"
                name="qty"
                min="0"
                placeholder="0"
                value={form.qty}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <input
                type="text"
                name="description"
                placeholder="Short description"
                value={form.description}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Image URL</label>
              <input
                type="text"
                name="image"
                placeholder="https://..."
                value={form.image}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting
                ? editingId
                  ? "Updating..."
                  : "Adding..."
                : editingId
                  ? "Update Product"
                  : "Add Product"}
            </button>

            {editingId && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleCancelEdit}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="card">
        <h2>Products ({products.length})</h2>
        {error && <div className="error-box">{error}</div>}

        {!error && products.length === 0 ? (
          <p className="user-meta">Dont have any products now..!!
          </p>
        ) : (
          <div className="table-wrapper">
            <table className="products-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Price</th>
                  <th>Qty</th>
                  <th>Description</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((item) => {
                  const id = item._id || item.id;
                  return (
                    <tr key={id}>
                      <td>
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="product-thumb"
                          />
                        ) : (
                          "-"
                        )}
                      </td>
                      <td>
                        <strong>{item.name}</strong>
                      </td>
                      <td>₹{item.price}</td>
                      <td>{item.qty}</td>
                      <td>{item.description || "-"}</td>
                      <td>
                        <div className="action-buttons">
                          <button
                            type="button"
                            className="btn btn-edit"
                            onClick={() => handleEditClick(item)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger"
                            onClick={() => handleDelete(id)}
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
    </div>
  );
}

import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { getProducts } from "../../services/productService";
import "./AdminPanel.css";

function AdminPanel() {
  const user = JSON.parse(localStorage.getItem("iuStoreUser") || "null");
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (user?.role === "admin") {
      loadProducts();
    }
  }, [user?.role]);

  if (user?.role !== "admin") {
    return <Navigate to="/login" replace />;
  }

  async function loadProducts() {
    try {
      const response = await getProducts();
      setProducts(response);
    } catch (error) {
      setStatus(error.message || "Products could not be loaded");
    }
  }

  return (
    <main className="admin-panel">
      <section className="admin-panel__header">
        <h1>Admin Panel</h1>
        <p>Manage IU STORE products, orders, and customers.</p>
      </section>

      <section className="admin-panel__actions">
        <Link className="admin-action-card" to="/admin/products/new">
          <h2>Add new item</h2>
          <p>Create a product with code, price, images, colours, status, and stock.</p>
        </Link>
        <article className="admin-action-card">
          <h2>Orders</h2>
          <p>Track customer orders and checkout activity.</p>
        </article>
        <article className="admin-action-card">
          <h2>Users</h2>
          <p>Review registered customer accounts.</p>
        </article>
      </section>

      <section className="admin-panel__section">
        <h2>Current Products</h2>
        {status && <p className="admin-panel__status">{status}</p>}
        <div className="admin-product-list">
          {products.map((product) => (
            <article className="admin-product-card" key={product.id}>
              <img src={product.image} alt={product.name} />
              <div>
                <h3>{product.name}</h3>
                <p>{product.productCode}</p>
                <strong>LKR {Number(product.price).toFixed(2)}</strong>
                <p>{product.status}</p>
                <ul>
                  {product.colors?.map((color) => (
                    <li key={color.name}>
                      {color.name}:{" "}
                      {color.sizes?.length
                        ? color.sizes.map((size) => `${size.ukSize} (${size.stock})`).join(", ")
                        : color.stock}
                    </li>
                  ))}
                </ul>
              </div>
              <Link className="admin-product-card__edit" to={`/admin/products/${product.id}/edit`}>
                Edit
              </Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

export default AdminPanel;

import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { getProducts } from "../../services/productService";
import "./AdminPanel.css";

function AdminItemsPage() {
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
        <h1>Items</h1>
        <p>Add new items and manage current products.</p>
      </section>

      <div className="admin-panel__toolbar">
        <Link className="admin-panel__back" to="/admin">
          Back to Admin Panel
        </Link>
        <Link className="admin-panel__primary-link" to="/admin/products/new">
          Add new item
        </Link>
      </div>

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

export default AdminItemsPage;

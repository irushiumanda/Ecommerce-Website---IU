import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { getProducts } from "../../services/productService";
import {
  getSiteSettings,
  updateSiteSettings,
} from "../../services/siteSettingsService";
import "./AdminPanel.css";

function AdminPanel() {
  const user = JSON.parse(localStorage.getItem("iuStoreUser") || "null");
  const [homeHeroImage, setHomeHeroImage] = useState("");
  const [products, setProducts] = useState([]);
  const [settingsStatus, setSettingsStatus] = useState("");
  const [status, setStatus] = useState("");
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  useEffect(() => {
    if (user?.role === "admin") {
      loadProducts();
      loadSiteSettings();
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

  async function loadSiteSettings() {
    try {
      const settings = await getSiteSettings();
      setHomeHeroImage(settings.homeHeroImage || "");
    } catch (error) {
      setSettingsStatus(error.message || "Home page settings could not be loaded");
    }
  }

  function handleHomeImageChange(event) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setHomeHeroImage(reader.result);
      setSettingsStatus("");
    };
    reader.readAsDataURL(file);
  }

  async function handleSettingsSubmit(event) {
    event.preventDefault();
    setIsSavingSettings(true);
    setSettingsStatus("");

    try {
      const response = await updateSiteSettings({ homeHeroImage });
      setSettingsStatus(response.message);
    } catch (error) {
      setSettingsStatus(error.message || "Home page image could not be saved");
    } finally {
      setIsSavingSettings(false);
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
        <h2>Home Page</h2>
        <form className="admin-home-form" onSubmit={handleSettingsSubmit}>
          <label className="admin-product-form__file">
            Full Screen Home Image
            <input accept="image/*" onChange={handleHomeImageChange} type="file" />
          </label>
          {homeHeroImage && (
            <img
              alt="Home page full screen preview"
              className="admin-home-form__preview"
              src={homeHeroImage}
            />
          )}
          <button disabled={isSavingSettings || !homeHeroImage} type="submit">
            {isSavingSettings ? "Saving..." : "Save Home Image"}
          </button>
          {settingsStatus && <p className="admin-product-form__status">{settingsStatus}</p>}
        </form>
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

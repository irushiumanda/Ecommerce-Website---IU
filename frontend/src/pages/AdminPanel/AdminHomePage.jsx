import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  getSiteSettings,
  updateSiteSettings,
} from "../../services/siteSettingsService";
import "./AdminPanel.css";

function AdminHomePage() {
  const user = JSON.parse(localStorage.getItem("iuStoreUser") || "null");
  const [homeHeroImage, setHomeHeroImage] = useState("");
  const [settingsStatus, setSettingsStatus] = useState("");
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  useEffect(() => {
    if (user?.role === "admin") {
      loadSiteSettings();
    }
  }, [user?.role]);

  if (user?.role !== "admin") {
    return <Navigate to="/login" replace />;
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
        <h1>Home Page</h1>
        <p>Change the full screen image shown on the storefront home page.</p>
      </section>

      <Link className="admin-panel__back" to="/admin">
        Back to Admin Panel
      </Link>

      <section className="admin-panel__section">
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
    </main>
  );
}

export default AdminHomePage;

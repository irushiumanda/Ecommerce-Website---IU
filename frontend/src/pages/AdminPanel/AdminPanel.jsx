import { Link, Navigate } from "react-router-dom";
import "./AdminPanel.css";

function AdminPanel() {
  const user = JSON.parse(localStorage.getItem("iuStoreUser") || "null");

  if (user?.role !== "admin") {
    return <Navigate to="/login" replace />;
  }

  return (
    <main className="admin-panel">
      <section className="admin-panel__header">
        <h1>Admin Panel</h1>
        <p>Choose an area to manage.</p>
      </section>

      <section className="admin-panel__actions">
        <Link className="admin-action-card" to="/admin/purchases">
          <h2>Purchases</h2>
          <p>Review customer orders and purchase activity.</p>
        </Link>
        <Link className="admin-action-card" to="/admin/home">
          <h2>Home Page</h2>
          <p>Change the full screen home image.</p>
        </Link>
        <Link className="admin-action-card" to="/admin/items">
          <h2>Items</h2>
          <p>Add new items and edit current products.</p>
        </Link>
      </section>
    </main>
  );
}

export default AdminPanel;

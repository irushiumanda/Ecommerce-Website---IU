import { Navigate } from "react-router-dom";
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
        <p>Manage IU STORE products, orders, and customers.</p>
      </section>

      <section className="admin-panel__grid">
        <article>
          <h2>Products</h2>
          <p>Add, edit, and review store products.</p>
        </article>
        <article>
          <h2>Orders</h2>
          <p>Track customer orders and checkout activity.</p>
        </article>
        <article>
          <h2>Users</h2>
          <p>Review registered customer accounts.</p>
        </article>
      </section>
    </main>
  );
}

export default AdminPanel;

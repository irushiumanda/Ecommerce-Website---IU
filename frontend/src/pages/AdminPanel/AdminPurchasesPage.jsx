import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { getOrders } from "../../services/orderService";
import "./AdminPanel.css";

function AdminPurchasesPage() {
  const user = JSON.parse(localStorage.getItem("iuStoreUser") || "null");
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (user?.role === "admin") {
      loadOrders();
    }
  }, [user?.role]);

  if (user?.role !== "admin") {
    return <Navigate to="/login" replace />;
  }

  async function loadOrders() {
    try {
      const response = await getOrders();
      setOrders(response);
    } catch (error) {
      setStatus(error.message || "Purchases could not be loaded");
    }
  }

  return (
    <main className="admin-panel">
      <section className="admin-panel__header">
        <h1>Purchases</h1>
        <p>Review customer purchase activity.</p>
      </section>

      <Link className="admin-panel__back" to="/admin">
        Back to Admin Panel
      </Link>

      <section className="admin-panel__section">
        <h2>Customer Orders</h2>
        {status && <p className="admin-panel__status">{status}</p>}
        {!status && orders.length === 0 && (
          <p className="admin-panel__status">No purchases yet.</p>
        )}
        <div className="admin-purchase-list">
          {orders.map((order) => (
            <article className="admin-purchase-card" key={order._id || order.id}>
              <div>
                <h3>Order {String(order._id || order.id).slice(-8)}</h3>
                <p>{order.createdAt ? new Date(order.createdAt).toLocaleString() : "New order"}</p>
              </div>
              <strong>LKR {Number(order.total || 0).toFixed(2)}</strong>
              <p>{order.status || "pending"}</p>
              <ul>
                {order.items?.map((item, index) => (
                  <li key={`${item.product}-${index}`}>
                    {item.product}: {item.quantity}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

export default AdminPurchasesPage;

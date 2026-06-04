import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { getOrders, updateOrderStatus } from "../../services/orderService";
import "./AdminPanel.css";

const ORDER_STATUSES = ["pending", "confirmed", "cancelled", "out to deliver", "delivered"];

function AdminPurchasesPage() {
  const user = JSON.parse(localStorage.getItem("iuStoreUser") || "null");
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState("");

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

  async function handleStatusChange(orderId, nextStatus) {
    setStatus("");
    setUpdatingOrderId(orderId);

    try {
      const updatedOrder = await updateOrderStatus(orderId, nextStatus);
      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          (order._id || order.id) === orderId ? updatedOrder : order
        )
      );
    } catch (error) {
      setStatus(error.message || "Order status could not be updated");
    } finally {
      setUpdatingOrderId("");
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
                {order.customer?.name && <p>{order.customer.name}</p>}
              </div>
              <strong>LKR {Number(order.total || 0).toFixed(2)}</strong>
              <label className="admin-purchase-card__status">
                Status
                <select
                  disabled={updatingOrderId === (order._id || order.id)}
                  onChange={(event) => handleStatusChange(order._id || order.id, event.target.value)}
                  value={order.status || "pending"}
                >
                  {ORDER_STATUSES.map((orderStatus) => (
                    <option key={orderStatus} value={orderStatus}>
                      {orderStatus}
                    </option>
                  ))}
                </select>
              </label>
              <p className="admin-purchase-card__meta">
                Payment: {order.paymentMethod === "card" ? "Card" : "Cash on Delivery"}
              </p>
              <ul>
                {order.items?.map((item, index) => (
                  <li key={`${item.product}-${index}`}>
                    {item.product}
                    {item.colorName && ` (${item.colorName}, ${item.ukSize})`}: {item.quantity}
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

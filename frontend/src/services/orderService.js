import { apiRequest } from "./api";

export function getOrders(userId) {
  const query = userId ? `?user=${encodeURIComponent(userId)}` : "";
  return apiRequest(`/orders${query}`);
}

export function createOrder(order) {
  return apiRequest("/orders", {
    body: JSON.stringify(order),
    method: "POST",
  });
}

export function updateOrderStatus(orderId, status) {
  return apiRequest(`/orders/${orderId}/status`, {
    body: JSON.stringify({ status }),
    method: "PATCH",
  });
}

export function cancelOrder(orderId, userId) {
  return apiRequest(`/orders/${orderId}/cancel`, {
    body: JSON.stringify({ user: userId }),
    method: "PATCH",
  });
}

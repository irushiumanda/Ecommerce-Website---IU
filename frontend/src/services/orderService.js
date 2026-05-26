import { apiRequest } from "./api";

export function getOrders() {
  return apiRequest("/orders");
}

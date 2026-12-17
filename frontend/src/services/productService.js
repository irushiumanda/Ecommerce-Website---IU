import { apiRequest } from "./api";

export function getProducts() {
  return apiRequest("/products", { cache: "no-store" });
}

export function getProduct(productId) {
  return apiRequest(`/products/${productId}`);
}

export function createProduct(product) {
  return apiRequest("/products", {
    body: JSON.stringify(product),
    method: "POST",
  });
}

export function updateProduct(productId, product) {
  return apiRequest(`/products/${productId}`, {
    body: JSON.stringify(product),
    method: "PUT",
  });
}

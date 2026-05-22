import { apiRequest } from "./api";

export function login(credentials) {
  return apiRequest("/users/login", {
    body: JSON.stringify(credentials),
    method: "POST",
  });
}

export function register(user) {
  return apiRequest("/users/register", {
    body: JSON.stringify(user),
    method: "POST",
  });
}

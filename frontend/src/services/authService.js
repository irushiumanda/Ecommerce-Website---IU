import { apiRequest } from "./api";

export function login(credentials) {
  return apiRequest("/users/login", {
    body: JSON.stringify(credentials),
    method: "POST",
  });
}

export function googleLogin(credential) {
  return apiRequest("/users/google-login", {
    body: JSON.stringify({ credential }),
    method: "POST",
  });
}

export function forgotPassword(details) {
  return apiRequest("/users/forgot-password", {
    body: JSON.stringify(details),
    method: "POST",
  });
}

export function register(user) {
  return apiRequest("/users/register", {
    body: JSON.stringify(user),
    method: "POST",
  });
}

export function updateProfile(userId, profile) {
  return apiRequest(`/users/${userId}/profile`, {
    body: JSON.stringify(profile),
    method: "PUT",
  });
}

export function changePassword(userId, passwords) {
  return apiRequest(`/users/${userId}/password`, {
    body: JSON.stringify(passwords),
    method: "PUT",
  });
}

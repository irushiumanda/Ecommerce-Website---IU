import { apiRequest } from "./api";

export function getSiteSettings() {
  return apiRequest("/site-settings");
}

export function updateSiteSettings(settings) {
  return apiRequest("/site-settings", {
    body: JSON.stringify(settings),
    method: "PUT",
  });
}

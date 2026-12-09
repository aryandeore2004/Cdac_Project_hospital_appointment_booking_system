// Central settings. Everything environment-specific lives here.
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";
// Default "/api": same origin. In development Vite proxies it to the gateway, in Docker nginx does.
export const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

export const STORAGE = { token: "sc_token", user: "sc_user" };
export const POLL_MS = 10000; // live queue refresh interval

export const ROLE_HOME = {
  PATIENT: "/patient/dashboard",
  DOCTOR: "/doctor/dashboard",
  RECEPTIONIST: "/receptionist/dashboard",
  ADMIN: "/admin/dashboard",
};

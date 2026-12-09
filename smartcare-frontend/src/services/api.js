// Axios instance for the real backend (Spring Cloud Gateway = single entry point).
// - Attaches the JWT to every request: Authorization: Bearer <token>
// - On 401 (expired / invalid token) clears the session and goes to /login
import axios from "axios";
import { API_BASE_URL, STORAGE } from "@/config";

const api = axios.create({ baseURL: API_BASE_URL, timeout: 15000 });

api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem(STORAGE.token);
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const onLogin = window.location.pathname.startsWith("/login");
    if (error.response?.status === 401 && !onLogin) {
      localStorage.removeItem(STORAGE.token);
      localStorage.removeItem(STORAGE.user);
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

export const data = (promise) => promise.then((r) => r.data);
export default api;

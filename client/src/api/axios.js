import axios from "axios";

// Same origin in production; Vite proxies /api to the server in development.
const api = axios.create({
  baseURL: "/api",
});

export default api;

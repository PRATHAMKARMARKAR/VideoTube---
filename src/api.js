// Shared Axios instance used by all components.
// In development: hits http://localhost:8000/api/v1
// In production (Vercel): reads VITE_API_URL env variable
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1",
  withCredentials: true,
});

export default api;

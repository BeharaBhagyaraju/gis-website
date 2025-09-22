import axios from "axios";
import store from "../store/store"; // import your Redux store

const api = axios.create({
  baseURL: "http://localhost:8000/api/v1", // your backend URL
  withCredentials: true, // if backend uses cookies
});

// Add a request interceptor to include the token in headers
api.interceptors.request.use(
  (config) => {
    const state = store.getState();
    const token = state.auth.token; // get token from Redux
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Optional: Add a response interceptor to handle errors globally
api.interceptors.response.use(
  (response) => response,

  (error) => {
    // e.g., logout on 401
    if (error.response && error.response.status === 401) {
      store.dispatch({ type: "auth/logout" });
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;

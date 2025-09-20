import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000/api/v1", // your backend URL
  withCredentials: true, // important for JWT cookies
});

export default api;

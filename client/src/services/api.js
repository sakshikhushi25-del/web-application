import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "https://web-application-e4b2.onrender.com//api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("medicare_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const localDate = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const getErrorMessage = (error) =>
  error.response?.data?.message || error.message || "Something went wrong.";

export default api;

import axios from "axios";
import { toast } from "sonner";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to format errors and display them using sonner toast
api.interceptors.response.use(
  (response) => {
    // If the response succeeded but success flag is explicitly false
    if (response.data && response.data.success === false) {
      const message = response.data.message || "Operation failed";
      toast.error(message);
      return Promise.reject(new Error(message));
    }
    return response;
  },
  (error) => {
    let message = "Network error. Please check your connection.";
    
    if (error.response) {
      // Server responded with non-2xx status code
      message = error.response.data?.message || error.response.data?.error || `Error: ${error.response.statusText}`;
      
      // Auto-clean token on 401 Unauthorized
      if (error.response.status === 401) {
        if (typeof window !== "undefined") {
          localStorage.removeItem("token");
        }
      }
    } else if (error.request) {
      // Request made but no response received
      message = "No response from backend server. Please make sure it is running.";
    } else {
      // Error in setting up the request
      message = error.message;
    }
    
    toast.error(message);
    return Promise.reject(error);
  }
);

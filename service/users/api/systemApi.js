import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const API = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    "Content-Type": "application/json",
  },
});

// ========== SYSTEM APIs ==========
export const systemApi = {
  // Get system status
  getStatus: () => API.get("/system/status/"),
  
  // Update system (ON/OFF)
  updateSystem: (data) => API.post("/system/update/", data),
};

export default API;
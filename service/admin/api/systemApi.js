import baseApi from "./baseApi";

export const adminSystemApi = {
  // Get system status
  getStatus: () => baseApi.get("/system/status/"),
  
  // Update system (ON/OFF)
  update: (data) => baseApi.post("/system/update/", data),
  
  // Get system settings
  getSettings: () => baseApi.get("/system/settings/"),
  
  // Update system settings
  updateSettings: (data) => baseApi.put("/system/settings/", data),
};

export default adminSystemApi;
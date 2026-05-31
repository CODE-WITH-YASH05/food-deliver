import baseApi from "./baseApi";

export const adminAuthApi = {
  // Admin login (using existing user with admin type)
  login: (credentials) => baseApi.post("/admin/login/", credentials),
  
  // Get admin profile
  getProfile: () => baseApi.get("/admin/profile/"),
  
  // Logout
  logout: () => baseApi.post("/admin/logout/"),
  
  // Check if user is admin
  checkAdmin: () => baseApi.get("/admin/check/"),
};

export default adminAuthApi;
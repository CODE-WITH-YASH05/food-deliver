// service/admin/api/adminUserApi.js
import baseApi from "./baseApi";

export const adminUserApi = {
  // Get all users
  getAllUsers: () => baseApi.get("/admin/users/"),

  // Get user details
  getUserDetail: (userId) => baseApi.get(`/admin/users/${userId}/`),

  // Update user status and type
  updateUserStatus: (userId, data) =>
    baseApi.patch(`/admin/users/${userId}/update-status/`, data),

  // Delete user
  deleteUser: (userId) => baseApi.delete(`/admin/users/${userId}/delete/`),
};

export default adminUserApi;

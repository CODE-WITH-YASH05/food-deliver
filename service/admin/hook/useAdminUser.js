// service/admin/hook/useAdminUser.js
import { useState, useEffect } from "react";
import { adminUserApi } from "../api/adminUserApi";

export const useAdminUser = () => {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    customers: 0,
    delivery: 0,
    active: 0,
    inactive: 0,
    verified: 0,
    unverified: 0
  });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await adminUserApi.getAllUsers();
      console.log("Users API Response:", response.data);
      
      let usersData = [];
      if (response.data && response.data.users) {
        usersData = response.data.users;
      } else if (Array.isArray(response.data)) {
        usersData = response.data;
      }
      
      setUsers(usersData);
      
      // Calculate stats
      const total = usersData.length;
      const customers = usersData.filter(u => u.user_type === 'customer').length;
      const delivery = usersData.filter(u => u.user_type === 'delivery').length;
      const active = usersData.filter(u => u.is_active === true).length;
      const inactive = usersData.filter(u => u.is_active === false).length;
      const verified = usersData.filter(u => u.is_verified === true).length;
      const unverified = usersData.filter(u => u.is_verified === false).length;
      
      setStats({ total, customers, delivery, active, inactive, verified, unverified });
      setError(null);
    } catch (err) {
      console.error("Fetch users error:", err);
      setError(err.response?.data?.error || "Failed to fetch users");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserDetail = async (userId) => {
    setLoading(true);
    try {
      const response = await adminUserApi.getUserDetail(userId);
      setSelectedUser(response.data.user);
      return { success: true, data: response.data.user };
    } catch (err) {
      console.error("Fetch user detail error:", err);
      setError(err.response?.data?.error || "Failed to fetch user details");
      return { success: false, error: err.response?.data?.error };
    } finally {
      setLoading(false);
    }
  };

  const updateUserStatus = async (userId, data) => {
    setLoading(true);
    try {
      const response = await adminUserApi.updateUserStatus(userId, data);
      await fetchUsers(); // Refresh list
      return { success: true, data: response.data };
    } catch (err) {
      console.error("Update user error:", err);
      const errorMsg = err.response?.data?.error || err.response?.data?.message || "Failed to update user";
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (userId) => {
    setLoading(true);
    try {
      await adminUserApi.deleteUser(userId);
      await fetchUsers(); // Refresh list
      return { success: true };
    } catch (err) {
      console.error("Delete user error:", err);
      const errorMsg = err.response?.data?.error || err.response?.data?.message || "Failed to delete user";
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return {
    users,
    selectedUser,
    loading,
    error,
    stats,
    fetchUsers,
    fetchUserDetail,
    updateUserStatus,
    deleteUser,
    setSelectedUser
  };
};

export default useAdminUser;
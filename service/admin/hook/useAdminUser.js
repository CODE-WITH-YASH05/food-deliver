// service/admin/hook/useAdminUser.js
import { useState, useEffect, useCallback, useRef } from "react";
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
    unverified: 0,
    todayJoined: 0,
    thisMonthJoined: 0,
  });
  const hasFetched = useRef(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await adminUserApi.getAllUsers();
      console.log("Users API Response:", response.data);

      let usersData = [];
      if (response.data && response.data.users) {
        usersData = response.data.users;
      } else if (Array.isArray(response.data)) {
        usersData = response.data;
      } else if (
        response.data &&
        response.data.data &&
        response.data.data.users
      ) {
        usersData = response.data.data.users;
      }

      setUsers(usersData);

      // Calculate stats
      const today = new Date().toISOString().split("T")[0];
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();

      const total = usersData.length;
      const customers = usersData.filter(
        (u) => u.user_type === "customer",
      ).length;
      const delivery = usersData.filter(
        (u) => u.user_type === "delivery",
      ).length;
      const active = usersData.filter((u) => u.is_active === true).length;
      const inactive = usersData.filter((u) => u.is_active === false).length;
      const verified = usersData.filter((u) => u.is_verified === true).length;
      const unverified = usersData.filter(
        (u) => u.is_verified === false,
      ).length;
      const todayJoined = usersData.filter(
        (u) => u.joined_date?.split("T")[0] === today,
      ).length;
      const thisMonthJoined = usersData.filter((u) => {
        if (!u.joined_date) return false;
        const date = new Date(u.joined_date);
        return (
          date.getMonth() === currentMonth && date.getFullYear() === currentYear
        );
      }).length;

      setStats({
        total,
        customers,
        delivery,
        active,
        inactive,
        verified,
        unverified,
        todayJoined,
        thisMonthJoined,
      });
      setError(null);
    } catch (err) {
      console.error("Fetch users error:", err);
      setError(err.response?.data?.error || "Failed to fetch users");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchUserDetail = useCallback(async (userId) => {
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
  }, []);

  const updateUserStatus = useCallback(
    async (userId, data) => {
      setLoading(true);
      try {
        console.log("Updating user:", userId, data);
        const response = await adminUserApi.updateUserStatus(userId, data);
        console.log("Update response:", response.data);

        if (response.data && response.data.success) {
          const updatedUser = response.data.user;

          // Update local state immediately for better UX
          setUsers((prevUsers) =>
            prevUsers.map((user) =>
              user.id === userId ? { ...user, ...updatedUser } : user,
            ),
          );

          // Also update selectedUser if it's the same
          if (selectedUser && selectedUser.id === userId) {
            setSelectedUser({ ...selectedUser, ...updatedUser });
          }

          // Fetch fresh data to ensure consistency
          await fetchUsers();

          return { success: true, data: response.data };
        } else {
          return {
            success: false,
            error: response.data?.error || "Update failed",
          };
        }
      } catch (err) {
        console.error("Update user error:", err);
        const errorMsg =
          err.response?.data?.error ||
          err.response?.data?.message ||
          "Failed to update user";
        setError(errorMsg);
        return { success: false, error: errorMsg };
      } finally {
        setLoading(false);
      }
    },
    [fetchUsers, selectedUser],
  );

  const deleteUser = useCallback(
    async (userId) => {
      setLoading(true);
      try {
        await adminUserApi.deleteUser(userId);
        await fetchUsers();
        return { success: true };
      } catch (err) {
        console.error("Delete user error:", err);
        const errorMsg =
          err.response?.data?.error ||
          err.response?.data?.message ||
          "Failed to delete user";
        setError(errorMsg);
        return { success: false, error: errorMsg };
      } finally {
        setLoading(false);
      }
    },
    [fetchUsers],
  );

  useEffect(() => {
    if (!hasFetched.current) {
      hasFetched.current = true;
      fetchUsers();
    }
  }, [fetchUsers]);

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
    setSelectedUser,
  };
};

export default useAdminUser;

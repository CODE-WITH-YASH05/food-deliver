import { useState, useEffect, useCallback } from "react";
import { adminReviewApi } from "../api/adminReviewApi";

export const useAdminReview = () => {
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    avg_rating: 0,
    approved: 0,
    pending: 0,
  });
  const [ratingDistribution, setRatingDistribution] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 1,
  });

  const fetchReviews = useCallback(
    async (filters = {}) => {
      setLoading(true);
      try {
        const params = {
          page: filters.page || pagination.page,
          limit: filters.limit || pagination.limit,
          search: filters.search || "",
          rating: filters.rating || "",
          status: filters.status || "",
        };

        const response = await adminReviewApi.getAll(params);
        console.log("Reviews response:", response.data);

        setReviews(response.data.reviews || []);
        setStats(
          response.data.stats || {
            total: 0,
            avg_rating: 0,
            approved: 0,
            pending: 0,
          },
        );
        setRatingDistribution(response.data.rating_distribution || []);
        setPagination({
          page: response.data.page || 1,
          limit: response.data.limit || 20,
          total: response.data.total || 0,
          totalPages: response.data.total_pages || 1,
        });
        setError(null);
      } catch (err) {
        console.error("Fetch reviews error:", err);
        setError(err.response?.data?.error || "Failed to fetch reviews");
      } finally {
        setLoading(false);
      }
    },
    [pagination.page, pagination.limit],
  );

  const updateReviewStatus = async (id, isApproved) => {
    setLoading(true);
    try {
      const response = await adminReviewApi.updateStatus(id, isApproved);
      await fetchReviews();
      return { success: true, data: response.data };
    } catch (err) {
      console.error("Update review status error:", err);
      return { success: false, error: err.response?.data?.error };
    } finally {
      setLoading(false);
    }
  };

  const deleteReview = async (id) => {
    setLoading(true);
    try {
      await adminReviewApi.delete(id);
      await fetchReviews();
      return { success: true };
    } catch (err) {
      console.error("Delete review error:", err);
      return { success: false, error: err.response?.data?.error };
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  return {
    reviews,
    stats,
    ratingDistribution,
    loading,
    error,
    pagination,
    fetchReviews,
    updateReviewStatus,
    deleteReview,
  };
};

export default useAdminReview;

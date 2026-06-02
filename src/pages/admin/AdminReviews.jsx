import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAdminReview } from "../../../service/admin/hook/useAdminReview";

const AdminReviews = () => {
  const {
    reviews,
    stats,
    ratingDistribution,
    loading,
    pagination,
    fetchReviews,
    updateReviewStatus,
    deleteReview,
  } = useAdminReview();

  const [searchTerm, setSearchTerm] = useState("");
  const [ratingFilter, setRatingFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedReview, setSelectedReview] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "",
  });

  const showNotification = (message, type = "success") => {
    setNotification({ show: true, message, type });
    setTimeout(
      () => setNotification({ show: false, message: "", type: "" }),
      3000,
    );
  };

  // Load reviews when filters change
  useEffect(() => {
    fetchReviews({
      page: currentPage,
      search: searchTerm,
      rating: ratingFilter,
      status: statusFilter,
    });
  }, [currentPage, searchTerm, ratingFilter, statusFilter]);

  const handleStatusChange = async (id, isApproved) => {
    const result = await updateReviewStatus(id, isApproved);
    if (result.success) {
      showNotification(
        `Review ${isApproved ? "approved" : "rejected"} successfully!`,
        "success",
      );
    } else {
      showNotification(
        result.error || "Failed to update review status",
        "error",
      );
    }
  };

  const handleDelete = async (id, userName) => {
    if (window.confirm(`Delete review by ${userName}?`)) {
      const result = await deleteReview(id);
      if (result.success) {
        showNotification("Review deleted successfully!", "success");
      } else {
        showNotification(result.error || "Failed to delete review", "error");
      }
    }
  };

  const getRatingStars = (rating) => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            className={`text-sm ${star <= rating ? "text-yellow-500" : "text-gray-600"}`}
          >
            ★
          </span>
        ))}
      </div>
    );
  };

  if (loading && reviews.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
          <p className="text-white mt-4">Loading reviews...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Notification Toast */}
      <AnimatePresence>
        {notification.show && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className={`fixed top-20 right-4 z-50 px-4 py-3 rounded-xl shadow-lg ${
              notification.type === "success"
                ? "bg-green-500 text-white"
                : "bg-red-500 text-white"
            }`}
          >
            {notification.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent">
            Review Management
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Manage and moderate customer reviews
          </p>
        </div>
        <button
          onClick={() =>
            fetchReviews({
              page: currentPage,
              search: searchTerm,
              rating: ratingFilter,
              status: statusFilter,
            })
          }
          className="px-4 py-2 bg-gray-700 text-white rounded-xl text-sm font-medium hover:bg-gray-600 transition flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-sm">refresh</span>
          Refresh
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-3 shadow-lg">
          <p className="text-white/80 text-xs">Total Reviews</p>
          <p className="text-white text-2xl font-bold">{stats.total}</p>
        </div>
        <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl p-3 shadow-lg">
          <p className="text-white/80 text-xs">Average Rating</p>
          <p className="text-white text-2xl font-bold">{stats.avg_rating}</p>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-3 shadow-lg">
          <p className="text-white/80 text-xs">Approved</p>
          <p className="text-white text-2xl font-bold">{stats.approved}</p>
        </div>
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-3 shadow-lg">
          <p className="text-white/80 text-xs">Pending</p>
          <p className="text-white text-2xl font-bold">{stats.pending}</p>
        </div>
      </div>

      {/* Rating Distribution */}
      <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
        <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
          <span className="material-symbols-outlined text-orange-500">
            star
          </span>
          Rating Distribution
        </h3>
        <div className="space-y-2">
          {ratingDistribution.map((item) => (
            <div key={item.rating} className="flex items-center gap-3">
              <div className="w-12 text-yellow-500 text-sm font-medium">
                {item.rating} ★
              </div>
              <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full"
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
              <div className="w-16 text-gray-400 text-xs">
                {item.count} reviews
              </div>
              <div className="w-12 text-gray-500 text-xs">
                {item.percentage}%
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
              search
            </span>
            <input
              type="text"
              placeholder="Search by user or review..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-10 pr-3 py-2 rounded-lg bg-gray-700 text-white text-sm border border-gray-600 focus:border-orange-500 outline-none"
            />
          </div>
          <select
            value={ratingFilter}
            onChange={(e) => {
              setRatingFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="px-3 py-2 rounded-lg bg-gray-700 text-white text-sm border border-gray-600 focus:border-orange-500 outline-none"
          >
            <option value="">All Ratings</option>
            <option value="5">5 Stars ★★★★★</option>
            <option value="4">4 Stars ★★★★☆</option>
            <option value="3">3 Stars ★★★☆☆</option>
            <option value="2">2 Stars ★★☆☆☆</option>
            <option value="1">1 Star ★☆☆☆☆</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="px-3 py-2 rounded-lg bg-gray-700 text-white text-sm border border-gray-600 focus:border-orange-500 outline-none"
          >
            <option value="">All Status</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
          </select>
        </div>
      </div>

      {/* Reviews Table */}
      <div className="bg-gray-800/50 rounded-xl overflow-hidden border border-gray-700">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px]">
            <thead className="bg-gray-700/50">
              <tr>
                <th className="px-4 py-3 text-left text-white text-sm">ID</th>
                <th className="px-4 py-3 text-left text-white text-sm">User</th>
                <th className="px-4 py-3 text-left text-white text-sm">
                  Order ID
                </th>
                <th className="px-4 py-3 text-left text-white text-sm">
                  Rating
                </th>
                <th className="px-4 py-3 text-left text-white text-sm">
                  Review
                </th>
                <th className="px-4 py-3 text-left text-white text-sm">Date</th>
                <th className="px-4 py-3 text-left text-white text-sm">
                  Status
                </th>
                <th className="px-4 py-3 text-center text-white text-sm">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {reviews.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center py-12 text-gray-400">
                    No reviews found
                  </td>
                </tr>
              ) : (
                reviews.map((review) => (
                  <tr
                    key={review.id}
                    className="border-t border-gray-700 hover:bg-gray-700/30 transition"
                  >
                    <td className="px-4 py-3 text-gray-400 text-sm">
                      #{review.id}
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <p className="text-white text-sm font-medium">
                          {review.user_name}
                        </p>
                        <p className="text-gray-500 text-xs">
                          {review.user_phone}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-orange-400 font-mono text-sm">
                        #{review.order_id}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {getRatingStars(review.rating)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="max-w-[250px]">
                        <p className="text-gray-300 text-sm line-clamp-2">
                          {review.review_text || "No comment provided"}
                        </p>
                        {review.food_names && review.food_names.length > 0 && (
                          <p className="text-gray-500 text-xs mt-1">
                            Items: {review.food_names.join(", ")}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs">
                      {review.created_date}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            handleStatusChange(review.id, !review.is_approved)
                          }
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            review.is_approved
                              ? "bg-green-500/20 text-green-400"
                              : "bg-yellow-500/20 text-yellow-400"
                          }`}
                        >
                          {review.is_approved ? "Approved" : "Pending"}
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={() => {
                            setSelectedReview(review);
                            setShowDetailModal(true);
                          }}
                          className="p-1.5 bg-orange-500/20 text-orange-400 rounded-lg hover:bg-orange-500/30 transition"
                          title="View Details"
                        >
                          <span className="material-symbols-outlined text-sm">
                            visibility
                          </span>
                        </button>
                        <button
                          onClick={() =>
                            handleDelete(review.id, review.user_name)
                          }
                          className="p-1.5 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition"
                          title="Delete"
                        >
                          <span className="material-symbols-outlined text-sm">
                            delete
                          </span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-4">
          <button
            onClick={() => setCurrentPage(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-3 py-1.5 rounded-lg bg-gray-700 text-white text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-600 transition"
          >
            Previous
          </button>
          <div className="flex gap-1">
            {[...Array(Math.min(5, pagination.totalPages))].map((_, i) => {
              let pageNum;
              if (pagination.totalPages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= pagination.totalPages - 2) {
                pageNum = pagination.totalPages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }
              return (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`w-8 h-8 rounded-lg text-sm font-medium transition ${
                    currentPage === pageNum
                      ? "bg-gradient-to-r from-orange-500 to-red-500 text-white"
                      : "bg-gray-700 text-gray-400 hover:bg-gray-600"
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>
          <button
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={currentPage === pagination.totalPages}
            className="px-3 py-1.5 rounded-lg bg-gray-700 text-white text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-600 transition"
          >
            Next
          </button>
        </div>
      )}

      {/* Review Detail Modal */}
      <AnimatePresence>
        {showDetailModal && selectedReview && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
            onClick={() => setShowDetailModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-gray-800 rounded-2xl max-w-md w-full p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-white">Review Details</h3>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="text-gray-400 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                <div className="bg-gray-700/30 rounded-xl p-3">
                  <p className="text-gray-400 text-xs">User</p>
                  <p className="text-white font-medium">
                    {selectedReview.user_name}
                  </p>
                  <p className="text-gray-500 text-xs">
                    {selectedReview.user_phone}
                  </p>
                </div>

                <div className="bg-gray-700/30 rounded-xl p-3">
                  <p className="text-gray-400 text-xs">Order ID</p>
                  <p className="text-orange-400 font-mono">
                    #{selectedReview.order_id}
                  </p>
                </div>

                <div className="bg-gray-700/30 rounded-xl p-3">
                  <p className="text-gray-400 text-xs">Rating</p>
                  {getRatingStars(selectedReview.rating)}
                </div>

                <div className="bg-gray-700/30 rounded-xl p-3">
                  <p className="text-gray-400 text-xs">Review</p>
                  <p className="text-white text-sm mt-1">
                    {selectedReview.review_text || "No comment provided"}
                  </p>
                </div>

                <div className="bg-gray-700/30 rounded-xl p-3">
                  <p className="text-gray-400 text-xs">Date</p>
                  <p className="text-white text-sm">
                    {selectedReview.created_date}
                  </p>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => {
                      handleStatusChange(
                        selectedReview.id,
                        !selectedReview.is_approved,
                      );
                      setShowDetailModal(false);
                    }}
                    className={`flex-1 py-2 rounded-lg font-medium transition ${
                      selectedReview.is_approved
                        ? "bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30"
                        : "bg-green-500/20 text-green-400 hover:bg-green-500/30"
                    }`}
                  >
                    {selectedReview.is_approved
                      ? "Reject Review"
                      : "Approve Review"}
                  </button>
                  <button
                    onClick={() => {
                      handleDelete(selectedReview.id, selectedReview.user_name);
                      setShowDetailModal(false);
                    }}
                    className="flex-1 py-2 bg-red-500/20 text-red-400 rounded-lg font-medium hover:bg-red-500/30 transition"
                  >
                    Delete Review
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminReviews;

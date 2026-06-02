import baseApi from "./baseApi";

export const adminReviewApi = {
  // Get all reviews
  getAll: (params = {}) => baseApi.get("/admin/reviews/", { params }),

  // Update review status (approve/reject)
  updateStatus: (id, isApproved) =>
    baseApi.patch(`/admin/reviews/${id}/status/`, { is_approved: isApproved }),

  // Delete review
  delete: (id) => baseApi.delete(`/admin/reviews/${id}/delete/`),
};

export default adminReviewApi;

import API from "./baseApi";

// =====================================
// ORDER APIs
// =====================================

export const orderApi = {

  // CREATE ORDER

  createOrder: (data) =>

    API.post(
      "/order/create/",
      data
    ),

  // GET ORDERS

  getOrders: () =>

    API.get(
      "/order/list/"
    ),

  // DELETE ORDER

  deleteOrder: (id) =>

    API.delete(
      `/order/delete/${id}/`
    ),
};

// =====================================
// REVIEW APIs
// =====================================

export const reviewApi = {

  // GET REVIEWS

  getReviews: () =>

    API.get(
      "/review/list/"
    ),

  // ADD REVIEW

  addReview: (data) =>

    API.post(
      "/review/add/",
      data
    ),

  // UPDATE REVIEW

  updateReview:
    (id, data) =>

      API.put(
        `/review/update/${id}/`,
        data
      ),

  // DELETE REVIEW

  deleteReview:
    (id) =>

      API.delete(
        `/review/delete/${id}/`
      ),
};
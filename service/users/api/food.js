import API from "./baseApi";

// =====================================
// SYSTEM APIs
// =====================================

export const getSystemStatus =
  () =>
    API.get("/system/status/");

export const updateSystem =
  (data) =>
    API.post(
      "/system/update/",
      data
    );

// =====================================
// CATEGORY APIs
// =====================================

export const getCategories =
  () =>
    API.get("/category/list/");

export const toggleCategory =
  (categoryId, isActive) =>

    API.post(
      "/category/toggle/",
      {
        category_id:
          categoryId,

        is_active:
          isActive,
      }
    );

// =====================================
// FOOD APIs
// =====================================

export const getFoods =
  (params = {}) => {

    return API.get(
      "/food/list/",
      { params }
    );
  };

export const toggleFood =
  (foodId, isAvailable) =>

    API.post(
      "/food/toggle/",
      {
        food_id: foodId,

        is_available:
          isAvailable,
      }
    );

// =====================================
// CART APIs
// =====================================

export const addToCartApi =
  (data) =>
    API.post(
      "/cart/add/",
      data
    );

export const getCartApi =
  (userId) =>
    API.get(
      `/cart/list/${userId}/`
    );

export const removeFromCartApi =
  (cartId) =>
    API.delete(
      `/cart/delete/${cartId}/`
    );
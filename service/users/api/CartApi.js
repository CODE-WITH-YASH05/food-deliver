import API from "./baseApi";

export const cartApi = {
  addToCart: (data) => API.post("/cart/add-to-cart/", data),

  getCart: () => API.get("/cart/list/"),

  removeFromCart: (cartId) => API.delete(`/cart/delete/${cartId}/`),
};

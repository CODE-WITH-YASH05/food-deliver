import API from "./baseApi";

// =====================================
// HOME APIs
// =====================================

export const getHomeData =
  () =>
    API.get(
      "/home-banner/"
    );
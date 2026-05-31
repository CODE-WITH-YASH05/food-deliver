import baseApi from "./baseApi";

export const adminCategoryApi = {

  getAll: () =>
    baseApi.get(
      "/category/list/?admin=true"
    ),

  create: (data) => {

    const formData = new FormData();

    Object.keys(data).forEach((key) => {

      if (
        data[key] !== null &&
        data[key] !== undefined &&
        data[key] !== ""
      ) {

        formData.append(
          key,
          data[key]
        );
      }
    });

    return baseApi.post(
      "/category/add/",
      formData,
      {
        headers: {
          "Content-Type":
            "multipart/form-data",
        },
      }
    );
  },

  update: (id, data) => {

    const formData = new FormData();

    Object.keys(data).forEach((key) => {

      if (
        data[key] !== null &&
        data[key] !== undefined &&
        data[key] !== ""
      ) {

        formData.append(
          key,
          data[key]
        );
      }
    });

    return baseApi.put(
      `/category/update/${id}/`,
      formData,
      {
        headers: {
          "Content-Type":
            "multipart/form-data",
        },
      }
    );
  },

  delete: (id) =>
    baseApi.delete(
      `/category/delete/${id}/`
    ),

  toggle: (id, isActive) =>
    baseApi.post(
      "/category/toggle/",
      {
        category_id: id,
        is_active: isActive
      }
    ),
};
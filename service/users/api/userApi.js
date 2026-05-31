import API from "./baseApi";

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000";

// =====================================
// IMAGE URL
// =====================================

export const getImageUrl =
  (path) => {

    if (!path)
      return null;

    if (
      path.startsWith(
        "http"
      )
    )
      return path;

    if (
      path.startsWith(
        "data:"
      )
    )
      return path;

    let cleanPath =

      path
        .replace(
          "/media/",
          ""
        )
        .replace(
          "media/",
          ""
        );

    return `${API_BASE_URL}/media/${cleanPath}`;
  };

// =====================================
// REGISTER
// =====================================

export const registerUser =
  (data) => {

    return API.post(
      "/register/",
      {
        phone:
          data.phone,

        name:
          data.name,

        email:
          data.email,

        password:
          data.password,
      }
    );
  };

// =====================================
// LOGIN
// =====================================

export const loginUser =
  (phone, password) => {

    return API.post(
      "/login/",
      {
        phone,
        password,
      }
    );
  };

// =====================================
// VERIFY OTP
// =====================================

export const verifyOtpApi =
  (phone, otp) => {

    return API.post(
      "/verify-otp/",
      {
        phone,
        otp,
      }
    );
  };
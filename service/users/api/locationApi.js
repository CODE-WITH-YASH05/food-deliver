// service/api/locationApi.js
import API from "./baseApi";

export const locationApi = {
  // Add new location
  addLocation: (data) => API.post("/add-location/", data),
  
  // Get all user locations
  getLocations: () => API.get("/locations/"),
  
  // Update location
  updateLocation: (id, data) => API.put(`/update-location/${id}/`, data),
  
  // Delete location
  deleteLocation: (id) => API.delete(`/delete-location/${id}/`),
};

export default locationApi;
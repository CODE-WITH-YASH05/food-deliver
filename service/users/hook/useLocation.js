// service/hook/useLocation.js
import { useState, useEffect } from "react";
import { locationApi } from "../api/locationApi";

export const useLocation = () => {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [defaultLocation, setDefaultLocation] = useState(null);
  const [currentLocation, setCurrentLocation] = useState(null);

  // Get user's current location from browser
  const getCurrentLocation = () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation not supported"));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            address: "Current Location",
            title: "Current Location",
            location_type: "current",
          };
          setCurrentLocation(location);
          resolve(location);
        },
        (error) => {
          reject(error);
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    });
  };

  // Fetch all saved locations
  const fetchLocations = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLocations([]);
      return;
    }

    setLoading(true);
    try {
      const response = await locationApi.getLocations();
      let data = [];
      
      if (response.data && response.data.locations) {
        data = response.data.locations;
      } else if (Array.isArray(response.data)) {
        data = response.data;
      }
      
      setLocations(data);
      
      // Find default location
      const defaultLoc = data.find(loc => loc.is_default === true);
      setDefaultLocation(defaultLoc || data[0] || null);
      
      setError(null);
    } catch (err) {
      console.error("Fetch locations error:", err);
      setError(err.response?.data?.error || "Failed to fetch locations");
    } finally {
      setLoading(false);
    }
  };

  // Add new location
  const addLocation = async (locationData) => {
    setLoading(true);
    try {
      const response = await locationApi.addLocation(locationData);
      await fetchLocations(); // Refresh list
      return { success: true, data: response.data };
    } catch (err) {
      console.error("Add location error:", err);
      const errorMsg = err.response?.data?.error || "Failed to add location";
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  // Update location
  const updateLocation = async (id, locationData) => {
    setLoading(true);
    try {
      const response = await locationApi.updateLocation(id, locationData);
      await fetchLocations(); // Refresh list
      return { success: true, data: response.data };
    } catch (err) {
      console.error("Update location error:", err);
      const errorMsg = err.response?.data?.error || "Failed to update location";
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  // Delete location
  const deleteLocation = async (id) => {
    setLoading(true);
    try {
      await locationApi.deleteLocation(id);
      await fetchLocations(); // Refresh list
      return { success: true };
    } catch (err) {
      console.error("Delete location error:", err);
      const errorMsg = err.response?.data?.error || "Failed to delete location";
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  };

  // Set default location
  const setAsDefault = async (id) => {
    const location = locations.find(loc => loc.id === id);
    if (location) {
      // Update with is_default = true
      const result = await updateLocation(id, { ...location, is_default: true });
      if (result.success) {
        setDefaultLocation(location);
      }
      return result;
    }
    return { success: false, error: "Location not found" };
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      fetchLocations();
    }
  }, []);

  return {
    locations,
    loading,
    error,
    defaultLocation,
    currentLocation,
    fetchLocations,
    addLocation,
    updateLocation,
    deleteLocation,
    setAsDefault,
    getCurrentLocation,
  };
};

export default useLocation;
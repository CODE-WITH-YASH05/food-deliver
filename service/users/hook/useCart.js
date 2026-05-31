import { useState, useEffect } from "react";
import { cartApi } from "../api/CartApi";

export const useCart = (userId) => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [totalAmount, setTotalAmount] = useState(0);

  // Fetch cart items
  const fetchCart = async () => {
    setLoading(true);

    try {
      const response = await cartApi.getCart(userId);

      const items = response.data.cart_items || [];

      setCartItems(items);

      const total = items.reduce(
        (sum, item) => sum + Number(item.price) * item.quantity,
        0,
      );

      setTotalAmount(total);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to fetch cart");
    } finally {
      setLoading(false);
    }
  };

  // Add item to cart
  const addToCart = async (foodId, quantity = 1) => {
    if (!userId) {
      setError("Please login first");
      return { success: false };
    }

    setLoading(true);
    try {
      await cartApi.addToCart({
        user_id: userId,
        food_id: foodId,
        quantity: quantity,
      });
      await fetchCart(); // Refresh cart
      return { success: true };
    } catch (err) {
      setError(err.response?.data?.error || "Failed to add to cart");
      return { success: false, error: err.response?.data?.error };
    } finally {
      setLoading(false);
    }
  };

  // Remove item from cart
  const removeFromCart = async (cartId) => {
    setLoading(true);
    try {
      await cartApi.removeFromCart(cartId);
      await fetchCart(); // Refresh cart
      return { success: true };
    } catch (err) {
      setError(err.response?.data?.error || "Failed to remove from cart");
      return { success: false };
    } finally {
      setLoading(false);
    }
  };

  // Update quantity

  const updateQuantity = async (cartId, newQuantity) => {
    if (newQuantity <= 0) {
      return removeFromCart(cartId);
    }

    setLoading(true);

    try {
      // Find the item
      const item = cartItems.find((i) => i.id === cartId);

      if (item) {
        // Remove old item
        await cartApi.removeFromCart(cartId);

        // Add again with new quantity
        await cartApi.addToCart({
          user_id: userId,

          food_id: item.food?.id || item.food_id || item.id,

          quantity: newQuantity,
        });

        await fetchCart();
      }

      return { success: true };
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update quantity");

      return { success: false };
    } finally {
      setLoading(false);
    }
  };

  // Clear cart
  const clearCart = async () => {
    setLoading(true);
    try {
      // Remove all items one by one
      for (const item of cartItems) {
        await cartApi.removeFromCart(item.id);
      }
      await fetchCart();
      return { success: true };
    } catch (err) {
      setError(err.response?.data?.error || "Failed to clear cart");
      return { success: false };
    } finally {
      setLoading(false);
    }
  };

  // Get cart count
  const getCartCount = () => {
    return cartItems.reduce((sum, item) => sum + item.quantity, 0);
  };

  useEffect(() => {
    if (userId) {
      fetchCart();
    }
  }, [userId]);

  return {
    cartItems,
    loading,
    error,
    totalAmount,
    cartCount: getCartCount(),
    fetchCart,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
  };
};

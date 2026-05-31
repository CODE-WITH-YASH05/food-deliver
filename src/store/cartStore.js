// store/cartStore.js - Make sure addToCart works properly
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      isCartOpen: false,
      totalAmount: 0,
      
      openCart: () => set({ isCartOpen: true }),
      closeCart: () => set({ isCartOpen: false }),
      toggleCart: () => set((state) => ({ isCartOpen: !state.isCartOpen })),
      
      // ✅ FIXED: addToCart function
      addToCart: (item, restaurantId, restaurantName) => {
        const existingItem = get().items.find(
          (i) => i.id === item.id
        )
        
        let newItems
        if (existingItem) {
          // If item already exists, increase quantity
          newItems = get().items.map((i) =>
            i.id === item.id
              ? { ...i, quantity: i.quantity + 1 }
              : i
          )
        } else {
          // Add new item with quantity 1
          newItems = [
            ...get().items,
            {
              ...item,
              quantity: 1,
            },
          ]
        }
        
        const totalAmount = newItems.reduce(
          (sum, item) => sum + (item.price * item.quantity),
          0
        )
        
        set({ items: newItems, totalAmount })
      },
      
      removeFromCart: (itemId, restaurantId) => {
        const newItems = get().items.filter(
          (i) => i.id !== itemId
        )
        const totalAmount = newItems.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0
        )
        set({ items: newItems, totalAmount })
      },
      
      updateQuantity: (itemId, restaurantId, quantity) => {
        if (quantity <= 0) {
          get().removeFromCart(itemId, restaurantId)
          return
        }
        
        const newItems = get().items.map((i) =>
          i.id === itemId
            ? { ...i, quantity }
            : i
        )
        
        const totalAmount = newItems.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0
        )
        
        set({ items: newItems, totalAmount })
      },
      
      clearCart: () => set({ items: [], totalAmount: 0 }),
      
      getCartCount: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0)
      },
    }),
    {
      name: 'cart-storage',
    }
  )
)
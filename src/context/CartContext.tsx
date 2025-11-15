"use client";

import { createContext, useContext, useState, ReactNode } from 'react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next'; // Import useTranslation

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

interface CartContextType {
  cartItems: CartItem[];
  addItem: (item: Omit<CartItem, 'id'> & { id?: string }) => void;
  removeItem: (itemId: string) => void;
  updateItemQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartItemCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const { t } = useTranslation(); // Initialize useTranslation

  const addItem = (item: Omit<CartItem, 'id'> & { id?: string }) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((i) => i.name === item.name);
      if (existingItem) {
        toast.info(t("updated_quantity_toast", { itemName: item.name })); // Use translation
        return prevItems.map((i) =>
          i.name === item.name ? { ...i, quantity: i.quantity + (item.quantity || 1) } : i
        );
      } else {
        const newItem: CartItem = { ...item, id: item.id || Date.now().toString(), quantity: item.quantity || 1 };
        toast.success(t("item_added_to_cart_toast", { itemName: newItem.name })); // Use translation
        return [...prevItems, newItem];
      }
    });
  };

  const removeItem = (itemId: string) => {
    setCartItems((prevItems) => {
      const itemToRemove = prevItems.find(item => item.id === itemId);
      if (itemToRemove) {
        toast.info(t("item_removed_from_cart_toast", { itemName: itemToRemove.name })); // Use translation
      }
      return prevItems.filter((item) => item.id !== itemId);
    });
  };

  const updateItemQuantity = (itemId: string, quantity: number) => {
    setCartItems((prevItems) => {
      if (quantity <= 0) {
        return prevItems.filter((item) => item.id !== itemId);
      }
      return prevItems.map((item) =>
        item.id === itemId ? { ...item, quantity } : item
      );
    });
  };

  const clearCart = () => {
    setCartItems([]);
    toast.info(t("cart_cleared_toast")); // Use translation
  };

  const cartTotal = cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  const cartItemCount = cartItems.reduce((count, item) => count + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addItem,
        removeItem,
        updateItemQuantity,
        clearCart,
        cartTotal,
        cartItemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
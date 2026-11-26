import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { addToCart, getCart, removeCartItem, updateCartItem } from "../api";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { isAuth } = useAuth();
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const loadCart = useCallback(async () => {
    setError("");

    if (!isAuth) {
      setItems([]);
      return;
    }

    setIsLoading(true);
    try {
      const data = await getCart();
      setItems(data.items);
    } catch (error) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  }, [isAuth]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const addItem = async (productId, quantity) => {
    await addToCart(productId, quantity);
    await loadCart();
  };

  const updateItem = async (itemId, quantity) => {
    await updateCartItem(itemId, quantity);
    await loadCart();
  };

  const removeItem = async (itemId) => {
    await removeCartItem(itemId);
    await loadCart();
  };

  let count = 0;
  let total = 0;
  items.forEach((item) => {
    count += item.quantity;
    total += Number(item.price) * item.quantity;
  });

  const value = {
    items,
    count,
    total,
    isLoading,
    error,
    loadCart,
    addItem,
    updateItem,
    removeItem,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => useContext(CartContext);

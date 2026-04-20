import { createContext, useContext, useEffect, useState } from 'react';
import { cartApi } from '../api/endpoints';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user, isClient } = useAuth();
  const [cart, setCart] = useState({ items: [], total: 0, count: 0 });
  const [loading, setLoading] = useState(false);

  const fetchCart = async () => {
    if (!user || !isClient()) return;
    try {
      const { data } = await cartApi.get();
      setCart(data);
    } catch {}
  };

  useEffect(() => { fetchCart(); }, [user]);

  const addToCart = async (productId, quantity = 1) => {
    setLoading(true);
    try {
      const { data } = await cartApi.add({ product_id: productId, quantity });
      setCart(data);
      return data;
    } finally { setLoading(false); }
  };

  const updateItem = async (itemId, quantity) => {
    const { data } = await cartApi.update(itemId, { quantity });
    setCart(data);
  };

  const removeItem = async (itemId) => {
    const { data } = await cartApi.remove(itemId);
    setCart(data);
  };

  const clearCart = async () => {
    const { data } = await cartApi.clear();
    setCart(data);
  };

  return (
    <CartContext.Provider value={{ cart, loading, addToCart, updateItem, removeItem, clearCart, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);

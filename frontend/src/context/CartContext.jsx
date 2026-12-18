import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);
const GUEST_CART_KEY = 'robomart_guest_cart';

function loadGuestCart() {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const syncFromBackend = async () => {
    setLoading(true);
    try {
      // Merge any guest items first
      const guest = loadGuestCart();
      if (guest.length > 0) {
        for (const g of guest) {
          try {
            await api.addToCart(g.product.id, g.quantity);
          } catch {
            // ignore unavailable/deleted item
          }
        }
        localStorage.removeItem(GUEST_CART_KEY);
      }
      const data = await api.getCart();
      setItems(data.items || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      syncFromBackend();
    } else {
      setItems(loadGuestCart());
    }
  }, [isAuthenticated]);

  const saveGuest = (next) => {
    setItems(next);
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(next));
  };

  const addItem = async (product, quantity = 1) => {
    if (isAuthenticated) {
      await api.addToCart(product.id, quantity);
      const data = await api.getCart();
      setItems(data.items || []);
      return;
    }
    const existing = items.find((i) => i.product.id === product.id);
    if (existing) {
      const next = items.map((i) =>
        i.product.id === product.id ? { ...i, quantity: i.quantity + quantity } : i
      );
      saveGuest(next);
    } else {
      saveGuest([...items, { id: `guest-${product.id}`, product, quantity }]);
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    if (quantity <= 0) {
      return removeItem(itemId);
    }
    if (isAuthenticated) {
      await api.updateCartItem(itemId, quantity);
      const data = await api.getCart();
      setItems(data.items || []);
      return;
    }
    const next = items.map((i) => (i.id === itemId ? { ...i, quantity } : i));
    saveGuest(next);
  };

  const removeItem = async (itemId) => {
    if (isAuthenticated) {
      await api.removeCartItem(itemId);
      const data = await api.getCart();
      setItems(data.items || []);
      return;
    }
    const next = items.filter((i) => i.id !== itemId);
    saveGuest(next);
  };

  const clearCart = async () => {
    if (isAuthenticated) {
      await api.clearCart();
      setItems([]);
      return;
    }
    saveGuest([]);
  };

  const totalCount = items.reduce((sum, i) => sum + Number(i.quantity || 0), 0);
  const totalPrice = items.reduce(
    (sum, i) =>
      sum +
      Number(i.product?.discounted_price_pkr || i.product?.price_pkr || 0) *
        Number(i.quantity || 0),
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        loading,
        totalCount,
        totalPrice,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        refreshCart: syncFromBackend,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}

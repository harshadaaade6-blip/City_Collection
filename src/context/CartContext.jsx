
import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import { trackCartAdd } from "../utils/recommendationActivity";

const CartContext = createContext();

const getProductKey = (product) =>
  product._id || `${product.id}-${product.name}`;

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem("city-collection-cart");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [notification, setNotification] = useState("");
  const notificationTimer = useRef(null);

  useEffect(() => {
    localStorage.setItem(
      "city-collection-cart",
      JSON.stringify(cartItems)
    );
  }, [cartItems]);

  useEffect(() => {
    return () => clearTimeout(notificationTimer.current);
  }, []);

  const addToCart = (product) => {
    const key = getProductKey(product);

    trackCartAdd(product);

    setCartItems((items) => {
      const exists = items.find(
        (item) => item.cartKey === key
      );

      if (exists) {
        return items.map((item) =>
          item.cartKey === key
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...items,
        { ...product, cartKey: key, quantity: 1 },
      ];
    });

    setNotification(`${product.name} added to cart!`);

    clearTimeout(notificationTimer.current);

    notificationTimer.current = setTimeout(() => {
      setNotification("");
    }, 2500);
  };

  const updateQuantity = (key, quantity) => {
    if (quantity < 1) return;

    setCartItems((items) =>
      items.map((item) =>
        item.cartKey === key
          ? { ...item, quantity }
          : item
      )
    );
  };

  const removeFromCart = (key) => {
    setCartItems((items) =>
      items.filter((item) => item.cartKey !== key)
    );
  };

  const clearCart = () => setCartItems([]);

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cartItems.reduce(
    (total, item) =>
      total + Number(item.price || 0) * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartTotal,
      }}
    >
      {children}

      {notification && (
        <div
          role="status"
          style={{
            position: "fixed",
            bottom: "30px",
            right: "30px",
            background: "#302820",
            color: "#fff",
            padding: "16px 24px",
            borderRadius: "8px",
            boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
            zIndex: 9999,
            fontSize: "14px",
            fontWeight: "500",
          }}
        >
          ✓ {notification}
        </div>
      )}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
};

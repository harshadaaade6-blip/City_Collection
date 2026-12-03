import React, { createContext, useContext, useEffect, useState } from "react";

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

  useEffect(() => {
    localStorage.setItem("city-collection-cart", JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product) => {
    const key = getProductKey(product);

    setCartItems((items) => {
      const exists = items.find((item) => item.cartKey === key);

      if (exists) {
        return items.map((item) =>
          item.cartKey === key
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      return [...items, { ...product, cartKey: key, quantity: 1 }];
    });
  };

  const updateQuantity = (key, quantity) => {
    if (quantity < 1) return;

    setCartItems((items) =>
      items.map((item) =>
        item.cartKey === key ? { ...item, quantity } : item,
      ),
    );
  };

  const removeFromCart = (key) => {
    setCartItems((items) => items.filter((item) => item.cartKey !== key));
  };

  const clearCart = () => setCartItems([]);

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  const cartTotal = cartItems.reduce(
    (total, item) => total + Number(item.price || 0) * item.quantity,
    0,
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

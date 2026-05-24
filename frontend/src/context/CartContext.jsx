import { createContext, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);
const CART_HOLD_MS = 48 * 60 * 60 * 1000;
const CART_STORAGE_KEY = "iuStoreCart";

function isCartItemActive(item) {
  return Date.now() - item.addedAt < CART_HOLD_MS;
}

function getCartItemKey(productId, colorName, ukSize) {
  return `${productId}-${colorName}-${ukSize}`;
}

function loadCartItems() {
  try {
    const storedItems = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
    return Array.isArray(storedItems) ? storedItems.filter(isCartItemActive) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(loadCartItems);

  useEffect(() => {
    const cleanupExpiredItems = () => {
      setCartItems((items) => items.filter(isCartItemActive));
    };

    cleanupExpiredItems();
    const intervalId = setInterval(cleanupExpiredItems, 60 * 1000);

    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  function getReservedQuantity(productId, colorName, ukSize) {
    return cartItems
      .filter(
        (item) =>
          item.id === productId &&
          item.colorName === colorName &&
          item.ukSize === ukSize &&
          isCartItemActive(item)
      )
      .reduce((sum, item) => sum + item.quantity, 0);
  }

  function getAvailableStock(product, colorName, ukSize) {
    const color = product.colors?.find((item) => item.name === colorName);
    if (!color) {
      return 0;
    }

    const size = color.sizes?.find((item) => item.ukSize === ukSize);
    const stock = size ? Number(size.stock) : Number(color.stock);

    return Math.max(stock - getReservedQuantity(product.id, colorName, ukSize), 0);
  }

  function addToCart(product, colorName, ukSize) {
    const availableStock = getAvailableStock(product, colorName, ukSize);

    if (!colorName || !ukSize || availableStock <= 0) {
      return false;
    }

    setCartItems((items) => {
      const cartItemKey = getCartItemKey(product.id, colorName, ukSize);
      const existing = items.find((item) => item.cartItemKey === cartItemKey);

      if (existing) {
        return items.map((item) =>
          item.cartItemKey === cartItemKey ? { ...item, quantity: item.quantity + 1 } : item
        );
      }

      return [
        ...items,
        {
          ...product,
          addedAt: Date.now(),
          cartItemKey,
          colorName,
          quantity: 1,
          ukSize,
        },
      ];
    });

    return true;
  }

  function removeFromCart(cartItemKey) {
    setCartItems((items) => items.filter((item) => item.cartItemKey !== cartItemKey));
  }

  function increaseCartItem(cartItemKey) {
    const item = cartItems.find((cartItem) => cartItem.cartItemKey === cartItemKey);

    if (!item || getAvailableStock(item, item.colorName, item.ukSize) <= 0) {
      return false;
    }

    setCartItems((items) =>
      items.map((cartItem) =>
        cartItem.cartItemKey === cartItemKey
          ? { ...cartItem, quantity: cartItem.quantity + 1 }
          : cartItem
      )
    );

    return true;
  }

  function decreaseCartItem(cartItemKey) {
    setCartItems((items) =>
      items
        .map((item) =>
          item.cartItemKey === cartItemKey
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  const value = useMemo(
    () => ({
      addToCart,
      cartItems,
      decreaseCartItem,
      getAvailableStock,
      increaseCartItem,
      removeFromCart,
    }),
    [cartItems]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return context;
}

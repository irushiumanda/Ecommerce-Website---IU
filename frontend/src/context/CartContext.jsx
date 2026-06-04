import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);
const CART_HOLD_MS = 48 * 60 * 60 * 1000;
const CART_STORAGE_PREFIX = "iuStoreCart";

function isCartItemActive(item) {
  return Date.now() - item.addedAt < CART_HOLD_MS;
}

function getCartItemKey(productId, colorName, ukSize) {
  return `${productId}-${colorName}-${ukSize}`;
}

function getCartStorageKey(user) {
  return user?.id ? `${CART_STORAGE_PREFIX}:${user.id}` : "";
}

function loadCartItems(storageKey) {
  if (!storageKey) {
    return [];
  }

  try {
    const storedItems = JSON.parse(localStorage.getItem(storageKey) || "[]");
    return Array.isArray(storedItems) ? storedItems.filter(isCartItemActive) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const { user } = useAuth();
  const cartStorageKey = getCartStorageKey(user);
  const [cartItems, setCartItems] = useState(() => loadCartItems(cartStorageKey));
  const [checkoutItemKeys, setCheckoutItemKeys] = useState([]);
  const [loadedCartStorageKey, setLoadedCartStorageKey] = useState(cartStorageKey);

  useEffect(() => {
    setLoadedCartStorageKey(cartStorageKey);
    setCartItems(loadCartItems(cartStorageKey));
    setCheckoutItemKeys([]);
  }, [cartStorageKey]);

  useEffect(() => {
    const cleanupExpiredItems = () => {
      setCartItems((items) => items.filter(isCartItemActive));
    };

    cleanupExpiredItems();
    const intervalId = setInterval(cleanupExpiredItems, 60 * 1000);

    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (cartStorageKey && loadedCartStorageKey === cartStorageKey) {
      localStorage.setItem(cartStorageKey, JSON.stringify(cartItems));
    }
  }, [cartItems, cartStorageKey, loadedCartStorageKey]);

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

    if (!cartStorageKey || !colorName || !ukSize || availableStock <= 0) {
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
    setCheckoutItemKeys((keys) => keys.filter((key) => key !== cartItemKey));
  }

  function removeCartItems(cartItemKeys) {
    setCartItems((items) => items.filter((item) => !cartItemKeys.includes(item.cartItemKey)));
    setCheckoutItemKeys((keys) => keys.filter((key) => !cartItemKeys.includes(key)));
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

  function setCheckoutItems(cartItemKeys) {
    const availableKeys = new Set(cartItems.map((item) => item.cartItemKey));
    setCheckoutItemKeys(cartItemKeys.filter((key) => availableKeys.has(key)));
  }

  const checkoutItems = useMemo(
    () => cartItems.filter((item) => checkoutItemKeys.includes(item.cartItemKey)),
    [cartItems, checkoutItemKeys]
  );

  const value = useMemo(
    () => ({
      addToCart,
      cartItems,
      checkoutItems,
      decreaseCartItem,
      getAvailableStock,
      increaseCartItem,
      removeCartItems,
      removeFromCart,
      setCheckoutItems,
    }),
    [cartItems, checkoutItems]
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

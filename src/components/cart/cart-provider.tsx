"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import type { CartItem } from "@/types/cart";

const CART_STORAGE_KEY = "shikor_cart_v1";
const CART_EVENT = "shikor-cart-change";
const EMPTY_CART: CartItem[] = [];

let cachedRaw: string | null = null;
let cachedItems: CartItem[] = EMPTY_CART;

interface CartContextValue {
  items: CartItem[];
  isHydrated: boolean;
  totalItems: number;
  subtotalPoisha: number;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  replaceItems: (nextItems: CartItem[]) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function getCartSnapshot(): CartItem[] {
  if (typeof window === "undefined") return EMPTY_CART;
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (raw === cachedRaw) return cachedItems;
    cachedRaw = raw;
    if (!raw) {
      cachedItems = EMPTY_CART;
      return cachedItems;
    }
    const parsed = JSON.parse(raw);
    cachedItems = Array.isArray(parsed)
      ? parsed.filter(
          (entry): entry is CartItem =>
            Boolean(entry) &&
            typeof entry.productId === "string" &&
            typeof entry.quantity === "number" &&
            entry.quantity > 0 &&
            typeof entry.unitPricePoisha === "number",
        )
      : EMPTY_CART;
    return cachedItems;
  } catch {
    return EMPTY_CART;
  }
}

function getServerCartSnapshot(): CartItem[] {
  return EMPTY_CART;
}

function subscribeToCart(callback: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;

  function onStorage(event: StorageEvent) {
    if (event.key === CART_STORAGE_KEY || event.key === null) {
      callback();
    }
  }

  window.addEventListener("storage", onStorage);
  window.addEventListener(CART_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CART_EVENT, callback);
  };
}

function writeCartItems(items: CartItem[]) {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(items);
    cachedRaw = raw;
    cachedItems = items;
    window.localStorage.setItem(CART_STORAGE_KEY, raw);
    window.dispatchEvent(new Event(CART_EVENT));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

const subscribeNoop = () => () => undefined;

/**
 * Persistent shopping cart provider backed by localStorage + useSyncExternalStore.
 */
export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(
    subscribeToCart,
    getCartSnapshot,
    getServerCartSnapshot,
  );
  const isHydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

  const addItem = useCallback(
    (incoming: Omit<CartItem, "quantity">, quantity = 1) => {
      if (incoming.maxStock <= 0 || quantity <= 0) return;
      const prev = getCartSnapshot();
      const idx = prev.findIndex((i) => i.productId === incoming.productId);

      if (idx === -1) {
        writeCartItems([
          ...prev,
          {
            ...incoming,
            quantity: Math.min(quantity, incoming.maxStock),
          },
        ]);
        return;
      }

      const existing = prev[idx];
      const nextQty = Math.min(existing.quantity + quantity, incoming.maxStock);
      const copy = [...prev];
      copy[idx] = { ...incoming, quantity: nextQty };
      writeCartItems(copy);
    },
    [],
  );

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    const prev = getCartSnapshot();
    if (quantity <= 0) {
      writeCartItems(prev.filter((item) => item.productId !== productId));
      return;
    }
    writeCartItems(
      prev.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Math.min(quantity, Math.max(1, item.maxStock)) }
          : item,
      ),
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    const prev = getCartSnapshot();
    writeCartItems(prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    writeCartItems([]);
  }, []);

  const replaceItems = useCallback((nextItems: CartItem[]) => {
    writeCartItems(nextItems);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const subtotalPoisha = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + item.unitPricePoisha * item.quantity,
        0,
      ),
    [items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      isHydrated,
      totalItems,
      subtotalPoisha,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      replaceItems,
    }),
    [
      items,
      isHydrated,
      totalItems,
      subtotalPoisha,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      replaceItems,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

/**
 * Hook for accessing cart items, totals, and mutations.
 * Returns safe defaults if rendered outside CartProvider (e.g. /design-system).
 */
export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    return {
      items: EMPTY_CART,
      isHydrated: false,
      totalItems: 0,
      subtotalPoisha: 0,
      addItem: () => undefined,
      updateQuantity: () => undefined,
      removeItem: () => undefined,
      clearCart: () => undefined,
      replaceItems: () => undefined,
    };
  }
  return ctx;
}

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export interface CartItem {
  id: number;
  name: string;
  price: number;
  imageUrl: string;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  ready: boolean;
  itemCount: number;
  total: number;
  /** Increments on each addItem — used to trigger cart UI feedback. */
  addedPulse: number;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  setQuantity: (id: number, quantity: number) => void;
  removeItem: (id: number) => void;
  clear: () => void;
}

const STORAGE_KEY = "esho-guest-cart";

const CartContext = createContext<CartContextValue | null>(null);

type Listener = () => void;
const listeners = new Set<Listener>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function parseCart(raw: string | null): CartItem[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as CartItem[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) =>
        item &&
        typeof item.id === "number" &&
        typeof item.name === "string" &&
        typeof item.price === "number" &&
        typeof item.quantity === "number" &&
        item.quantity > 0,
    );
  } catch {
    return [];
  }
}

function getCartSnapshot(): string {
  if (typeof window === "undefined") return "[]";
  return sessionStorage.getItem(STORAGE_KEY) ?? "[]";
}

function getServerCartSnapshot(): string {
  return "[]";
}

function writeCart(items: CartItem[]) {
  if (typeof window === "undefined") return;
  try {
    if (items.length === 0) {
      sessionStorage.removeItem(STORAGE_KEY);
    } else {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }
  } catch {
    // Ignore quota / private mode failures.
  }
  emitChange();
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [addedPulse, setAddedPulse] = useState(0);
  const raw = useSyncExternalStore(
    subscribe,
    getCartSnapshot,
    getServerCartSnapshot,
  );
  const items = useMemo(() => parseCart(raw), [raw]);

  const addItem = useCallback(
    (item: Omit<CartItem, "quantity">, quantity = 1) => {
      const current = parseCart(getCartSnapshot());
      const existing = current.find((entry) => entry.id === item.id);
      const next = existing
        ? current.map((entry) =>
            entry.id === item.id
              ? { ...entry, quantity: entry.quantity + quantity }
              : entry,
          )
        : [...current, { ...item, quantity }];
      writeCart(next);
      setAddedPulse((n) => n + 1);
    },
    [],
  );

  const setQuantity = useCallback((id: number, quantity: number) => {
    const current = parseCart(getCartSnapshot());
    const next =
      quantity <= 0
        ? current.filter((entry) => entry.id !== id)
        : current.map((entry) =>
            entry.id === id ? { ...entry, quantity } : entry,
          );
    writeCart(next);
  }, []);

  const removeItem = useCallback((id: number) => {
    writeCart(parseCart(getCartSnapshot()).filter((entry) => entry.id !== id));
  }, []);

  const clear = useCallback(() => writeCart([]), []);

  const value = useMemo<CartContextValue>(() => {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const total = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    return {
      items,
      ready: true,
      itemCount,
      total,
      addedPulse,
      addItem,
      setQuantity,
      removeItem,
      clear,
    };
  }, [items, addedPulse, addItem, setQuantity, removeItem, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}

"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface CartItemClient {
  bookId: string;
  slug: string;
  title: string;
  authorName: string;
  coverImageUrl: string;
  priceMinor: number | null;
  originalPriceMinor?: number | null;
  availableQty: number;
  quantity: number;
}

export interface SessionUserClient {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  avatarUrl?: string | null;
  hasGoogleAccount?: boolean;
  roleCode: "SUPER_ADMIN" | "ADMIN" | "GESTIONNAIRE" | "CUSTOMER";
}

interface StoreContextValue {
  user: SessionUserClient | null;
  authLoading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  items: CartItemClient[];
  cartCount: number;
  subtotalMinor: number;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (item: Omit<CartItemClient, "quantity">, qty?: number) => void;
  updateQuantity: (bookId: string, quantity: number) => void;
  removeFromCart: (bookId: string) => void;
  clearCart: () => void;
  triggerIntroReplay: () => void;
  introReplayNonce: number;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);
const LOCAL_CART_KEY = "jupiter_cart_v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUserClient | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [items, setItems] = useState<CartItemClient[]>([]);
  const [cartLoaded, setCartLoaded] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [introReplayNonce, setIntroReplayNonce] = useState(0);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { user: SessionUserClient | null };
        setUser(data.user);
      }
    } catch {
      // ignore network error
    } finally {
      setAuthLoading(false);
    }
  }, []);

  // Load local cart + sync with DB cart on mount
  useEffect(() => {
    void refreshUser();
    try {
      const raw = localStorage.getItem(LOCAL_CART_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartItemClient[];
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // ignore invalid JSON
    }
    setCartLoaded(true);
  }, [refreshUser]);

  // Fetch server cart once authenticated and merge/hydrate
  useEffect(() => {
    if (!cartLoaded || authLoading) return;
    if (!user) return;

    (async () => {
      try {
        const res = await fetch("/api/cart", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { cart: { items: CartItemClient[] } };
        if (data.cart.items.length > 0 && items.length === 0) {
          setItems(data.cart.items);
          localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(data.cart.items));
        } else if (items.length > 0) {
          await fetch("/api/cart", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              items: items.map((i) => ({ bookId: i.bookId, quantity: i.quantity })),
            }),
          });
        }
      } catch {
        // ignore
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, cartLoaded, authLoading]);

  const persistCart = useCallback(
    (nextItems: CartItemClient[]) => {
      setItems(nextItems);
      try {
        localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(nextItems));
      } catch {
        // ignore storage quota
      }
      if (cartLoaded) {
        void fetch("/api/cart", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: nextItems.map((i) => ({
              bookId: i.bookId,
              quantity: i.quantity,
            })),
          }),
        }).catch(() => {});
      }
    },
    [cartLoaded]
  );

  const addToCart = useCallback(
    (item: Omit<CartItemClient, "quantity">, qty = 1) => {
      if (item.priceMinor === null || item.priceMinor <= 0) return;
      if (item.availableQty <= 0) return;

      const existing = items.find((i) => i.bookId === item.bookId);
      const nextItems = existing
        ? items.map((i) =>
            i.bookId === item.bookId
              ? {
                  ...i,
                  availableQty: item.availableQty,
                  priceMinor: item.priceMinor,
                  quantity: Math.min(i.quantity + qty, item.availableQty),
                }
              : i
          )
        : [
            ...items,
            {
              ...item,
              quantity: Math.min(qty, item.availableQty),
            },
          ];

      persistCart(nextItems);
      setIsCartOpen(true);
    },
    [items, persistCart]
  );

  const updateQuantity = useCallback(
    (bookId: string, quantity: number) => {
      if (quantity <= 0) {
        persistCart(items.filter((i) => i.bookId !== bookId));
        return;
      }
      persistCart(
        items.map((i) =>
          i.bookId === bookId
            ? { ...i, quantity: Math.min(quantity, Math.max(1, i.availableQty)) }
            : i
        )
      );
    },
    [items, persistCart]
  );

  const removeFromCart = useCallback(
    (bookId: string) => {
      persistCart(items.filter((i) => i.bookId !== bookId));
    },
    [items, persistCart]
  );

  const clearCart = useCallback(() => {
    setItems([]);
    try {
      localStorage.removeItem(LOCAL_CART_KEY);
    } catch {
      // ignore
    }
    void fetch("/api/cart", { method: "DELETE" }).catch(() => {});
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  }, []);

  const triggerIntroReplay = useCallback(() => {
    try {
      localStorage.removeItem("jupiter_intro_seen");
    } catch {
      // ignore
    }
    setIntroReplayNonce((n) => n + 1);
  }, []);

  const cartCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotalMinor = items.reduce(
    (acc, item) => acc + (item.priceMinor ?? 0) * item.quantity,
    0
  );

  return (
    <StoreContext.Provider
      value={{
        user,
        authLoading,
        refreshUser,
        logout,
        items,
        cartCount,
        subtotalMinor,
        isCartOpen,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        triggerIntroReplay,
        introReplayNonce,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore doit être utilisé à l'intérieur de StoreProvider");
  }
  return ctx;
}

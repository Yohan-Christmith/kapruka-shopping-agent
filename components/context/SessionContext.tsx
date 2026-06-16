"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { CartItem, CheckoutDetails, SessionState } from "@/types/chat";
import type { Lang } from "@/lib/sinhala";

interface SessionContextValue {
  session: SessionState;
  sessionId: string;
  addToCart: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void;
  removeFromCart: (productId: string) => void;
  updateCheckout: (partial: Partial<CheckoutDetails>) => void;
  setLanguage: (lang: Lang) => void;
  clearCart: () => void;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [sessionId] = useState(() => crypto.randomUUID());
  const [session, setSession] = useState<SessionState>({ cart: [], language: "en" });

  const value = useMemo<SessionContextValue>(
    () => ({
      session,
      sessionId,
      addToCart: (item) => {
        setSession((s) => {
          const existing = s.cart.find((c) => c.productId === item.productId);
          if (existing) {
            return {
              ...s,
              cart: s.cart.map((c) =>
                c.productId === item.productId
                  ? { ...c, quantity: c.quantity + (item.quantity ?? 1) }
                  : c
              ),
            };
          }
          return {
            ...s,
            cart: [...s.cart, { ...item, quantity: item.quantity ?? 1 }],
          };
        });
      },
      removeFromCart: (productId) => {
        setSession((s) => ({ ...s, cart: s.cart.filter((c) => c.productId !== productId) }));
      },
      updateCheckout: (partial) => {
        setSession((s) => ({ ...s, checkout: { ...s.checkout, ...partial } }));
      },
      setLanguage: (lang) => setSession((s) => ({ ...s, language: lang })),
      clearCart: () => setSession((s) => ({ ...s, cart: [] })),
    }),
    [session, sessionId]
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within SessionProvider");
  return ctx;
}

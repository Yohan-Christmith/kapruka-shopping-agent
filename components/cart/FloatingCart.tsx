"use client";

import { useState } from "react";
import { useSession } from "@/components/context/SessionContext";
import { formatLKR } from "@/lib/utils";
import { labels } from "@/lib/sinhala";

interface Props {
  onCheckout: () => void;
}

export function FloatingCart({ onCheckout }: Props) {
  const { session, removeFromCart } = useSession();
  const [open, setOpen] = useState(false);
  const t = labels[session.language];
  const count = session.cart.reduce((n, i) => n + i.quantity, 0);
  const total = session.cart.reduce((n, i) => n + i.price * i.quantity, 0);

  if (count === 0) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="relative rounded-full bg-kapruka-purple px-4 py-2 text-sm font-semibold text-white shadow-soft"
      >
        {t.cart}
        <span className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-kapruka-gold text-xs text-kapruka-purple-deep">
          {count}
        </span>
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-72 rounded-2xl bg-white p-4 shadow-soft">
          <ul className="max-h-48 space-y-2 overflow-y-auto">
            {session.cart.map((item) => (
              <li key={item.productId} className="flex justify-between text-sm">
                <span className="line-clamp-1 pr-2">
                  {item.name} ×{item.quantity}
                </span>
                <button
                  type="button"
                  onClick={() => removeFromCart(item.productId)}
                  className="text-kapruka-ink-soft hover:text-red-600"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-3 font-semibold text-kapruka-purple">{formatLKR(total)}</p>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onCheckout();
            }}
            className="mt-3 w-full rounded-full bg-kapruka-gold py-2 text-sm font-bold text-kapruka-purple-deep"
          >
            {t.checkout}
          </button>
        </div>
      )}
    </div>
  );
}

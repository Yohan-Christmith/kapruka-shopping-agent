"use client";

import { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import type { CreateOrderResult } from "@/types/mcp";
import { formatLKR } from "@/lib/utils";
import { useSession } from "@/components/context/SessionContext";
import { labels } from "@/lib/sinhala";

export function PayNowPanel({ order }: { order: CreateOrderResult }) {
  const { session, clearCart } = useSession();
  const t = labels[session.language];
  const [remaining, setRemaining] = useState("");

  useEffect(() => {
    // Celebrate checkout ready
    confetti({ particleCount: 80, spread: 60, origin: { y: 0.7 } });

    const tick = () => {
      const diff = new Date(order.expires_at).getTime() - Date.now();
      if (diff <= 0) {
        setRemaining("Expired");
        return;
      }
      const m = Math.floor(diff / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setRemaining(`${m}:${s.toString().padStart(2, "0")}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [order.expires_at]);

  return (
    <div className="mx-auto max-w-lg p-8 text-center">
      <div className="rounded-2xl bg-white p-8 shadow-soft">
        <h2 className="text-2xl font-bold text-kapruka-purple">Order Ready!</h2>
        <p className="mt-2 text-kapruka-ink-soft">Total: {formatLKR(order.total.amount)}</p>
        <p className="mt-4 text-sm text-kapruka-ink-soft">
          Price locked for <span className="font-mono font-bold text-kapruka-purple">{remaining}</span>
        </p>
        <a
          href={order.checkout_url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => clearCart()}
          className="mt-6 inline-block w-full rounded-full bg-kapruka-gold py-4 text-lg font-bold text-kapruka-purple-deep shadow-lg hover:brightness-105"
        >
          {t.payNow}
        </a>
        <p className="mt-3 text-xs text-kapruka-ink-soft">Ref: {order.order_ref}</p>
      </div>
    </div>
  );
}

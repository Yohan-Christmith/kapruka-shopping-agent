"use client";

import type { TrackOrderResult } from "@/types/mcp";

export function OrderTimeline({ order }: { order: TrackOrderResult }) {
  return (
    <div className="mx-auto max-w-lg p-8">
      <h2 className="text-xl font-bold text-kapruka-purple">Order {order.order_number}</h2>
      <p className="mt-1 text-kapruka-ink-soft">{order.status_label}</p>
      <ol className="mt-6 space-y-4">
        {order.timeline?.map((step, i) => (
          <li key={i} className="flex items-start gap-3">
            <span
              className={`mt-1 h-3 w-3 rounded-full ${
                step.done ? "bg-kapruka-gold" : "bg-kapruka-line"
              }`}
            />
            <div>
              <p className="font-medium text-kapruka-ink">{step.label}</p>
              <p className="text-sm text-kapruka-ink-soft">{step.date}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

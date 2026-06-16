"use client";

import type { CheckDeliveryResult } from "@/types/mcp";
import { formatLKR } from "@/lib/utils";
import { ThreeDeliveryGlobe } from "@/components/canvas/ThreeDeliveryGlobe";

export function DeliveryFeasibility({ result }: { result: CheckDeliveryResult }) {
  const ok = result.available;

  return (
    <div className="mx-auto max-w-lg p-6 flex flex-col gap-6">
      {/* 3D Interactive Delivery Globe */}
      <ThreeDeliveryGlobe city={result.city} available={ok} />

      <div
        className={`rounded-2xl border p-6 shadow-soft transition-all duration-300 backdrop-blur-sm ${
          ok 
            ? "border-green-200 bg-green-50/70" 
            : "border-amber-200 bg-amber-50/70"
        }`}
      >
        <div className="flex items-center gap-2.5">
          <span
            className={`w-3.5 h-3.5 rounded-full ${
              ok ? "bg-kapruka-success animate-pulse" : "bg-kapruka-gold animate-pulse"
            }`}
          />
          <h2 className="text-xl font-bold text-kapruka-purple">
            {ok ? "Delivery Available" : "Delivery Issue"}
          </h2>
        </div>
        
        <div className="mt-4 space-y-2 text-kapruka-ink">
          <p className="flex justify-between border-b border-kapruka-line/50 pb-2">
            <span className="text-kapruka-ink-soft">Destination:</span>
            <span className="font-semibold text-kapruka-purple">{result.city}</span>
          </p>
          <p className="flex justify-between border-b border-kapruka-line/50 pb-2">
            <span className="text-kapruka-ink-soft">Delivery Date:</span>
            <span className="font-medium">{result.date}</span>
          </p>
          {result.rate?.amount != null && (
            <p className="flex justify-between border-b border-kapruka-line/50 pb-2">
              <span className="text-kapruka-ink-soft">Shipping Cost:</span>
              <span className="font-bold text-kapruka-purple">{formatLKR(result.rate.amount)}</span>
            </p>
          )}
          {result.next_available_date && !ok && (
            <p className="flex justify-between text-sm text-amber-800 bg-amber-100/50 p-2.5 rounded-lg mt-2">
              <span>Next available slot:</span>
              <span className="font-semibold">{result.next_available_date}</span>
            </p>
          )}
        </div>
        
        {result.warning && (
          <div className="mt-4 flex gap-2 rounded-xl bg-white/50 p-3 text-xs text-kapruka-ink-soft border border-kapruka-line/30 leading-relaxed">
            <svg className="w-4 h-4 text-kapruka-gold shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span>{result.warning}</span>
          </div>
        )}
      </div>
    </div>
  );
}


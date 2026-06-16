"use client";

import type { CanvasPayload } from "@/types/generative-ui";
import { ProductCarousel } from "@/components/canvas/ProductCarousel";
import { ProductDetailView } from "@/components/canvas/ProductDetailView";
import { DeliveryFeasibility } from "@/components/canvas/DeliveryFeasibility";
import { PayNowPanel } from "@/components/canvas/PayNowPanel";
import { OrderTimeline } from "@/components/canvas/OrderTimeline";
import { CheckoutForm } from "@/components/canvas/CheckoutForm";
import { FallbackSupport } from "@/components/canvas/FallbackSupport";
import { WelcomeHero } from "@/components/WelcomeHero";
import { labels } from "@/lib/sinhala";
import { ThreeEmptyCanvas } from "@/components/canvas/ThreeEmptyCanvas";
import { useSession } from "@/components/context/SessionContext";

interface Props {
  payload: CanvasPayload | null;
  onPrompt: (text: string) => void;
  showWelcome: boolean;
  onDismissWelcome: () => void;
}

export function GenerativeRenderer({ payload, onPrompt, showWelcome, onDismissWelcome }: Props) {
  const { session } = useSession();
  const t = labels[session.language];

  if (showWelcome) {
    return <WelcomeHero onPrompt={onPrompt} onDismiss={onDismissWelcome} />;
  }

  if (!payload || payload.type === "welcome") {
    return (
      <div className="relative flex h-full w-full items-center justify-center p-8 text-center overflow-hidden">
        {/* 3D Interactive Planet/Orb Grid Background */}
        <ThreeEmptyCanvas />

        {/* Floating glassmorphic message card */}
        <div className="relative z-10 max-w-sm bg-white/75 border border-white/20 backdrop-blur-md rounded-3xl p-6 shadow-soft transition-all duration-300 hover:shadow-lg hover:border-kapruka-gold/45 group">
          <div className="mx-auto w-10 h-10 rounded-full bg-kapruka-purple-soft/50 border border-kapruka-line/50 flex items-center justify-center mb-4 group-hover:scale-110 duration-300">
            <svg className="w-5 h-5 text-kapruka-purple" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-sm font-semibold text-kapruka-purple-deep leading-relaxed">
            {t.empty}
          </p>
        </div>
      </div>
    );
  }

  switch (payload.type) {
    case "ProductCarousel":
      return <ProductCarousel products={payload.products} query={payload.query} onPrompt={onPrompt} />;
    case "ProductDetail":
      return <ProductDetailView product={payload.product} onPrompt={onPrompt} />;
    case "DeliveryFeasibility":
      return <DeliveryFeasibility result={payload.result} />;
    case "PayNowPanel":
      return <PayNowPanel order={payload.order} />;
    case "OrderTimeline":
      return <OrderTimeline order={payload.order} />;
    case "CheckoutForm":
      return <CheckoutForm onPrompt={onPrompt} />;
    case "FallbackSupport":
      return <FallbackSupport message={payload.message} />;
    case "ComplementarySuggestions":
      return <ProductCarousel products={payload.products} query="Pairs well with…" onPrompt={onPrompt} />;
    default:
      return null;
  }
}


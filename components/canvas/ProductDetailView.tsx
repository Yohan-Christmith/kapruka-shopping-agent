"use client";

import { useState } from "react";
import Image from "next/image";
import type { KaprukaProduct } from "@/types/mcp";
import { formatLKR } from "@/lib/utils";
import { useSession } from "@/components/context/SessionContext";
import { labels } from "@/lib/sinhala";
import { ThreeProductView } from "@/components/canvas/ThreeProductView";

interface Props {
  product: KaprukaProduct;
  onPrompt: (text: string) => void;
}

export function ProductDetailView({ product, onPrompt }: Props) {
  const { addToCart, session } = useSession();
  const t = labels[session.language];
  const [show3D, setShow3D] = useState(false);

  return (
    <div className="mx-auto grid max-w-3xl gap-6 p-6 md:grid-cols-2">
      <div className="relative aspect-square rounded-2xl bg-kapruka-purple-soft border border-kapruka-line shadow-soft overflow-hidden">
        {/* 2D vs 3D View Selector Toggle */}
        <div className="absolute top-3 right-3 z-20 flex rounded-full bg-white/90 p-0.5 shadow-md border border-kapruka-line backdrop-blur">
          <button
            type="button"
            onClick={() => setShow3D(false)}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition-all duration-200 cursor-pointer ${
              !show3D
                ? "bg-kapruka-purple text-white shadow-sm"
                : "text-kapruka-purple-deep hover:bg-kapruka-purple-soft"
            }`}
          >
            2D
          </button>
          <button
            type="button"
            onClick={() => setShow3D(true)}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition-all duration-200 cursor-pointer flex items-center gap-1 ${
              show3D
                ? "bg-kapruka-purple text-white shadow-sm"
                : "text-kapruka-purple-deep hover:bg-kapruka-purple-soft"
            }`}
          >
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-kapruka-gold animate-pulse" />
            3D View
          </button>
        </div>

        {/* Product Viewer Screen */}
        {show3D ? (
          <ThreeProductView imageUrl={product.image_url} name={product.name} />
        ) : (
          product.image_url && (
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              className="object-cover transition-transform hover:scale-105 duration-500"
              sizes="400px"
              priority
            />
          )
        )}
      </div>

      <div>
        <p className="text-sm text-kapruka-ink-soft">{product.category.name}</p>
        <h2 className="mt-1 text-2xl font-bold text-kapruka-purple">{product.name}</h2>
        <p className="mt-2 text-xl font-semibold">{formatLKR(product.price.amount)}</p>
        <p className="mt-4 text-kapruka-ink-soft">{product.summary}</p>
        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            onClick={() =>
              addToCart({
                productId: product.id,
                name: product.name,
                price: product.price.amount ?? 0,
                currency: product.price.currency,
                imageUrl: product.image_url,
              })
            }
            className="rounded-full bg-kapruka-gold py-3 font-semibold text-kapruka-purple-deep hover:brightness-105 active:scale-95 transition-all shadow-md cursor-pointer"
          >
            {t.addToCart}
          </button>
          <button
            type="button"
            onClick={() => onPrompt(`Check delivery to Colombo tomorrow for product ${product.id}`)}
            className="rounded-full border border-kapruka-purple py-3 text-kapruka-purple font-medium hover:bg-kapruka-purple-soft active:scale-95 transition-all cursor-pointer"
          >
            {t.deliveryCheck}
          </button>
        </div>
      </div>
    </div>
  );
}


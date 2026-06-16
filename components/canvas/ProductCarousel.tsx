"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import type { KaprukaProduct } from "@/types/mcp";
import { formatLKR } from "@/lib/utils";
import { useSession } from "@/components/context/SessionContext";
import { labels } from "@/lib/sinhala";

interface Props {
  products: KaprukaProduct[];
  query: string;
  onPrompt: (text: string) => void;
}

export function ProductCarousel({ products, query, onPrompt }: Props) {
  const { addToCart, session } = useSession();
  const t = labels[session.language];

  return (
    <div className="p-6">
      <h2 className="mb-4 text-xl font-semibold text-kapruka-purple">
        {query}
        <span className="ml-2 text-sm font-normal text-kapruka-ink-soft">
          ({products.length} items)
        </span>
      </h2>
      <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory">
        {products.map((p, i) => (
          <motion.article
            // MCP search can return duplicate ids across pages/sorts; React keys must be unique.
            key={`${p.id}-${i}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="min-w-[220px] max-w-[220px] snap-start rounded-2xl bg-white p-3 shadow-soft"
          >
            <button
              type="button"
              onClick={() => onPrompt(`Show details for product ${p.id}`)}
              className="w-full text-left"
            >
              <div className="relative mb-3 aspect-square overflow-hidden rounded-xl bg-kapruka-purple-soft">
                {p.image_url ? (
                  <Image
                    src={p.image_url}
                    alt={p.name}
                    fill
                    className="object-cover"
                    sizes="220px"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-kapruka-ink-soft text-sm">
                    No image
                  </div>
                )}
              </div>
              <h3 className="line-clamp-2 text-sm font-medium text-kapruka-ink">{p.name}</h3>
              <p className="mt-1 text-sm font-semibold text-kapruka-purple">
                {formatLKR(p.price.amount)}
              </p>
            </button>
            <button
              type="button"
              onClick={() => {
                addToCart({
                  productId: p.id,
                  name: p.name,
                  price: p.price.amount ?? 0,
                  currency: p.price.currency,
                  imageUrl: p.image_url,
                });
              }}
              disabled={!p.in_stock}
              className="mt-3 w-full rounded-full bg-kapruka-gold py-2 text-sm font-semibold text-kapruka-purple-deep hover:brightness-105 disabled:opacity-50"
            >
              {t.addToCart}
            </button>
          </motion.article>
        ))}
      </div>
    </div>
  );
}

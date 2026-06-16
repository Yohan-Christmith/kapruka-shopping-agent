"use client";

import { useSession } from "@/components/context/SessionContext";
import { labels } from "@/lib/sinhala";

interface Props {
  onPrompt: (text: string) => void;
}

export function CheckoutForm({ onPrompt }: Props) {
  const { session, updateCheckout } = useSession();
  const t = labels[session.language];
  const c = session.checkout ?? {};

  const submit = () => {
    const cartDesc = session.cart
      .map((i) => `${i.productId} x${i.quantity}`)
      .join(", ");
    onPrompt(
      `Please create order with cart: ${cartDesc}. Recipient: ${c.recipientName}, phone ${c.recipientPhone}. Delivery: ${c.address}, ${c.city} on ${c.deliveryDate}. Sender: ${c.senderName}. Gift message: ${c.giftMessage ?? "none"}`
    );
  };

  return (
    <div className="mx-auto max-w-lg space-y-4 p-6">
      <h2 className="text-xl font-bold text-kapruka-purple">{t.checkout}</h2>
      {[
        { key: "recipientName", label: t.recipientName },
        { key: "recipientPhone", label: t.recipientPhone },
        { key: "address", label: t.address },
        { key: "city", label: t.city },
        { key: "deliveryDate", label: t.date, type: "date" },
        { key: "senderName", label: t.senderName },
        { key: "giftMessage", label: t.giftMessage },
      ].map((field) => (
        <label key={field.key} className="block">
          <span className="text-sm text-kapruka-ink-soft">{field.label}</span>
          <input
            type={field.type ?? "text"}
            className="mt-1 w-full rounded-xl border border-kapruka-line px-4 py-2"
            value={(c as Record<string, string>)[field.key] ?? ""}
            onChange={(e) => updateCheckout({ [field.key]: e.target.value })}
          />
        </label>
      ))}
      <button
        type="button"
        onClick={submit}
        className="w-full rounded-full bg-kapruka-purple py-3 font-semibold text-white"
      >
        {t.checkout}
      </button>
    </div>
  );
}

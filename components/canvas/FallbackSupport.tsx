"use client";

import { labels } from "@/lib/sinhala";
import { useSession } from "@/components/context/SessionContext";

export function FallbackSupport({ message }: { message: string }) {
  const { session } = useSession();
  const t = labels[session.language];

  return (
    <div className="mx-auto max-w-lg p-8 text-center">
      <p className="text-kapruka-ink">{message}</p>
      <p className="mt-4 font-semibold text-kapruka-purple">{t.fallback}</p>
      <div className="mt-4 flex flex-col gap-2">
        <a
          href="https://www.kapruka.com/contactUs/contactus.jsp"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-kapruka-purple py-3 text-white"
        >
          {t.hotline}
        </a>
        <a
          href="https://wa.me/94112345678"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-kapruka-purple py-3 text-kapruka-purple"
        >
          WhatsApp Kapruka
        </a>
      </div>
    </div>
  );
}

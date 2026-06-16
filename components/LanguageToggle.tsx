"use client";

import { useSession } from "@/components/context/SessionContext";
import type { Lang } from "@/lib/sinhala";

export function LanguageToggle() {
  const { session, setLanguage } = useSession();

  const toggle = (lang: Lang) => setLanguage(lang);

  return (
    <div className="flex rounded-full border border-kapruka-line text-sm">
      <button
        type="button"
        onClick={() => toggle("en")}
        className={`rounded-l-full px-3 py-1 ${session.language === "en" ? "bg-kapruka-purple text-white" : ""}`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => toggle("si")}
        className={`rounded-r-full px-3 py-1 ${session.language === "si" ? "bg-kapruka-purple text-white" : ""}`}
      >
        සිං
      </button>
    </div>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import { PromptChips } from "./PromptChips";
import { useSession } from "@/components/context/SessionContext";
import { labels } from "@/lib/sinhala";

interface Props {
  isLoading: boolean;
  onSend: (text: string) => void;
  showChips: boolean;
}

const CHIPS_EN = [
  "Birthday gifts under Rs.5000",
  "Fresh flowers in Colombo",
  "Cakes for delivery tomorrow",
  "Track my order",
];

const CHIPS_SI = [
  "උපන්දින තෑගි පෙන්වන්න",
  "කොළඹට මල්",
  "කේක් බෙදාහැරීම",
  "මගේ ඇණවුම ට්‍රැක් කරන්න",
];

export function ConciergeBar({ isLoading, onSend, showChips }: Props) {
  const [input, setInput] = useState("");
  const { session } = useSession();
  const t = labels[session.language];
  const chips = session.language === "si" ? CHIPS_SI : CHIPS_EN;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || isLoading) return;
    setInput("");
    onSend(text);
  };

  return (
    <div className="border-t border-kapruka-line/50 bg-surface-glass backdrop-blur-xl">
      {showChips && <PromptChips chips={chips} onSelect={onSend} />}
      {isLoading && <div className="h-0.5 animate-pulse bg-kapruka-purple" />}
      <form onSubmit={handleSubmit} className="flex gap-2 p-4">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t.askKavya}
          className="flex-1 rounded-2xl border border-kapruka-line bg-white/80 px-4 py-3 text-kapruka-ink outline-none focus:border-kapruka-purple"
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-kapruka-gold text-kapruka-purple-deep font-bold disabled:opacity-50"
          aria-label="Send"
        >
          ➤
        </button>
      </form>
    </div>
  );
}

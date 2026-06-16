"use client";

import type { UIMessage } from "ai";
import { ChatHistory } from "./ChatHistory";
import { ConciergeBar } from "./ConciergeBar";
import { ThreeChatBackground } from "@/components/canvas/ThreeChatBackground";

interface Props {
  messages: UIMessage[];
  errorText?: string;
  isLoading: boolean;
  onSend: (text: string) => void;
  showChips: boolean;
}

export function ChatPanel({ messages, errorText, isLoading, onSend, showChips }: Props) {
  return (
    <aside className="relative order-2 flex h-[42vh] w-full shrink-0 flex-col border-t border-kapruka-line bg-white/75 backdrop-blur-xl md:order-1 md:h-full md:w-[380px] md:shrink-0 md:border-r md:border-t-0 overflow-hidden shadow-soft">
      {/* Subtle 3D Stardust Particle Wave Background */}
      <ThreeChatBackground />

      {/* Foreground Content */}
      <div className="relative z-10 flex flex-1 flex-col min-h-0">
        {errorText && (
          <p className="border-b border-red-100 bg-red-50/80 px-4 py-2 text-xs text-red-600">{errorText}</p>
        )}
        <ChatHistory messages={messages} isLoading={isLoading} />
        <ConciergeBar isLoading={isLoading} onSend={onSend} showChips={showChips} />
      </div>
    </aside>
  );
}


"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { ShoppingCanvas } from "@/components/canvas/ShoppingCanvas";
import { ChatPanel } from "@/components/concierge/ChatPanel";
import { FloatingCart } from "@/components/cart/FloatingCart";
import { LanguageToggle } from "@/components/LanguageToggle";
import { SessionProvider, useSession } from "@/components/context/SessionContext";
import { extractCanvasFromMessages } from "@/lib/extract-canvas";
import { getChatStorageKey, loadStoredMessages } from "@/lib/chat-messages";
import type { SearchParams } from "@/lib/search-query";
import { labels } from "@/lib/sinhala";
import type { CanvasPayload } from "@/types/generative-ui";
import type { KaprukaProduct } from "@/types/mcp";

async function fetchProducts(params: SearchParams): Promise<KaprukaProduct[]> {
  const res = await fetch("/api/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ hints: params }),
  });
  const data = await res.json();
  return data.products ?? [];
}

// Gemini corrects intent first; rules are fallback inside /api/intent
async function resolveIntent(message: string): Promise<SearchParams | null> {
  try {
    const res = await fetch("/api/intent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    });
    const data = await res.json();
    return data.params ?? null;
  } catch {
    return null;
  }
}

function KavyaShell() {
  const { session, sessionId } = useSession();
  const [showWelcome, setShowWelcome] = useState(true);
  const [canvasOverride, setCanvasOverride] = useState<CanvasPayload | null>(null);
  const [searching, setSearching] = useState(false);
  const [storedMessages] = useState<UIMessage[]>(() => loadStoredMessages(sessionId));

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        prepareSendMessagesRequest: ({ messages }) => ({
          body: { messages, sessionId, session },
        }),
      }),
    [sessionId, session]
  );

  const { messages, sendMessage, status, error } = useChat({
    id: sessionId,
    messages: storedMessages,
    transport,
  });

  // Persist chat history for this browser session
  useEffect(() => {
    if (messages.length > 0) {
      sessionStorage.setItem(getChatStorageKey(sessionId), JSON.stringify(messages));
    }
  }, [messages, sessionId]);

  const isLoading = status === "streaming" || status === "submitted" || searching;
  const toolCanvas = extractCanvasFromMessages(messages);
  const canvasPayload = canvasOverride ?? toolCanvas;

  const errorText = error
    ? error.message.includes("quota") || error.message.includes("429")
      ? "Gemini quota reached — products still load on canvas."
      : error.message
    : undefined;

  const handleSend = useCallback(
    async (text: string) => {
      setShowWelcome(false);

      // Step 1: Gemini extracts corrected search intent (typos, exclusions, relation)
      const searchParams = await resolveIntent(text);
      if (searchParams) {
        setCanvasOverride(null);
        setSearching(true);
        try {
          const products = await fetchProducts(searchParams);
          if (products.length > 0) {
            setCanvasOverride({ type: "ProductCarousel", products, query: text });
          }
        } finally {
          setSearching(false);
        }
      }

      sendMessage({ text });
    },
    [sendMessage]
  );

  const handleCheckout = useCallback(() => {
    setShowWelcome(false);
    setCanvasOverride({ type: "CheckoutForm", cartCount: session.cart.length });
  }, [session.cart.length]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (toolCanvas) setCanvasOverride(null);
  }, [toolCanvas]);

  const t = labels[session.language];

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex shrink-0 items-center justify-between border-b border-kapruka-line bg-white px-4 py-3">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://www.kapruka.com/static/image/logo.jpg"
            alt="Kapruka"
            className="h-7 w-auto rounded"
          />
          <span className="hidden text-sm text-kapruka-ink-soft sm:inline">{t.aiBadge}</span>
        </div>
        <div className="flex items-center gap-3">
          <LanguageToggle />
          <FloatingCart onCheckout={handleCheckout} />
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <ChatPanel
          messages={messages}
          errorText={errorText}
          isLoading={isLoading}
          onSend={handleSend}
          showChips={messages.length === 0 && !showWelcome}
        />

        <ShoppingCanvas
          payload={canvasPayload}
          onPrompt={handleSend}
          showWelcome={showWelcome}
          onDismissWelcome={() => setShowWelcome(false)}
        />
      </div>
    </div>
  );
}

export function KavyaApp() {
  return (
    <SessionProvider>
      <KavyaShell />
    </SessionProvider>
  );
}

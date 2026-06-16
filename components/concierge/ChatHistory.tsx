"use client";

import { useEffect, useRef } from "react";
import type { UIMessage } from "ai";
import { motion } from "framer-motion";
import { getMessageText } from "@/lib/chat-messages";
import { ChatBubble } from "./ChatBubble";
import { AgentAvatar } from "./AgentAvatar";

interface Props {
  messages: UIMessage[];
  isLoading: boolean;
}

export function ChatHistory({ messages, isLoading }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll when new messages arrive
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const visible = messages
    .map((m) => ({ id: m.id, role: m.role, text: getMessageText(m) }))
    .filter((m) => m.text && (m.role === "user" || m.role === "assistant"));

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 scrollbar-thin">
      {visible.length === 0 && !isLoading && (
        <p className="text-center text-sm text-kapruka-ink-soft py-8">
          Say hi to Kavya — your messages appear here.
        </p>
      )}
      <div className="flex flex-col gap-3">
        {visible.map((m) => (
          <ChatBubble key={m.id} role={m.role as "user" | "assistant"} text={m.text} />
        ))}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, x: -10 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            className="flex items-center gap-2"
          >
            <AgentAvatar size={28} />
            <div className="rounded-2xl rounded-bl-md bg-white/90 border border-kapruka-line/40 backdrop-blur-sm px-4 py-3 shadow-sm">
              <span className="inline-flex gap-1.5">
                <span className="h-2 w-2 animate-bounce rounded-full bg-kapruka-purple [animation-delay:0ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-kapruka-purple [animation-delay:150ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-kapruka-purple [animation-delay:300ms]" />
              </span>
            </div>
          </motion.div>
        )}
      </div>
      <div ref={bottomRef} />
    </div>
  );
}


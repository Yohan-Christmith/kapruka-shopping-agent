import type { UIMessage } from "ai";

// Extract visible text from a UI message (skip tool/reasoning parts)
export function getMessageText(message: UIMessage): string {
  if (!message.parts?.length) return "";
  return message.parts
    .filter((p) => p.type === "text")
    .map((p) => (p.type === "text" ? p.text : ""))
    .join("")
    .trim();
}

export function getChatStorageKey(sessionId: string): string {
  return `kavya-chat-${sessionId}`;
}

export function loadStoredMessages(sessionId: string): UIMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = sessionStorage.getItem(getChatStorageKey(sessionId));
    return raw ? (JSON.parse(raw) as UIMessage[]) : [];
  } catch {
    return [];
  }
}

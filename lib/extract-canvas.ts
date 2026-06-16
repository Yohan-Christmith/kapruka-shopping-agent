import type { UIMessage } from "ai";
import { isToolUIPart } from "ai";
import type { CanvasPayload } from "@/types/generative-ui";

// Pull latest canvas UI from assistant tool outputs
export function extractCanvasFromMessages(messages: UIMessage[]): CanvasPayload | null {
  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i];
    if (msg.role !== "assistant" || !msg.parts) continue;

    for (let j = msg.parts.length - 1; j >= 0; j--) {
      const part = msg.parts[j];
      if (!isToolUIPart(part) || part.state !== "output-available") continue;

      const output = part.output as { ui?: CanvasPayload } | undefined;
      if (output?.ui) return output.ui;
    }
  }
  return null;
}

// Get last assistant text for concierge strip
export function extractAssistantText(messages: UIMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i];
    if (msg.role !== "assistant" || !msg.parts) continue;
    const text = msg.parts
      .filter((p) => p.type === "text")
      .map((p) => (p.type === "text" ? p.text : ""))
      .join("")
      .trim();
    if (text) return text;
  }
  return "";
}

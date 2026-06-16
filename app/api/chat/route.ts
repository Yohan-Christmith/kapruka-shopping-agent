import { google } from "@ai-sdk/google";
import { convertToModelMessages, stepCountIs, streamText, type UIMessage } from "ai";
import { kaprukaTools } from "@/lib/kapruka-tools";
import { detectReplyStyle, isCasualGreeting, replyStyleInstruction } from "@/lib/message-language";
import { KAVYA_SYSTEM_PROMPT } from "@/lib/system-prompt";
import { getSession, mergeSession } from "@/lib/session-store";
import type { SessionState } from "@/types/chat";

function lastUserText(messages: UIMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (m.role !== "user") continue;
    return m.parts
      .filter((p): p is { type: "text"; text: string } => p.type === "text")
      .map((p) => p.text)
      .join(" ")
      .trim();
  }
  return "";
}

export const maxDuration = 60;

export async function POST(req: Request) {
  const body = await req.json();
  const messages: UIMessage[] = body.messages ?? [];
  const sessionId: string = body.sessionId ?? "default";
  const clientSession: SessionState | undefined = body.session;

  if (clientSession) mergeSession(sessionId, clientSession);
  const session = getSession(sessionId);

  const cartSummary =
    session.cart.length > 0
      ? `\nCurrent cart (${session.cart.length} items): ${session.cart.map((i) => `${i.name} x${i.quantity}`).join(", ")}`
      : "";

  const lastText = lastUserText(messages);
  const replyStyle = detectReplyStyle(lastText, clientSession?.language ?? session.language ?? "en");
  const langHint = replyStyleInstruction(replyStyle, isCasualGreeting(lastText));

  // flash-lite has a separate free-tier quota bucket from flash
  const modelId = process.env.GEMINI_MODEL ?? "gemini-2.5-flash-lite";

  const result = streamText({
    model: google(modelId),
    system: KAVYA_SYSTEM_PROMPT + langHint + cartSummary,
    messages: await convertToModelMessages(messages),
    tools: kaprukaTools,
    stopWhen: stepCountIs(5),
    onFinish: async () => {
      // Session persisted via client round-trips
    },
  });

  return result.toUIMessageStreamResponse();
}

import { resolveSearchParams } from "@/lib/ai-intent";

export const maxDuration = 30;

// Gemini intent extraction → rule-based fallback
export async function POST(req: Request) {
  const { message } = await req.json();
  if (!message || typeof message !== "string") {
    return Response.json({ error: "message required" }, { status: 400 });
  }

  const result = await resolveSearchParams(message);
  return Response.json(result);
}

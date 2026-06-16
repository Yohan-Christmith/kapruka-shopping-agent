import { google } from "@ai-sdk/google";
import { generateObject } from "ai";
import { z } from "zod";
import { buildSearchParams, shouldSearchProducts, type SearchParams } from "@/lib/search-query";
import { getRelationHints } from "@/lib/product-catalog";

// Structured intent from Gemini — fixes typos before Kapruka search
const SearchIntentSchema = z.object({
  shouldSearch: z.boolean().describe("True when user wants to browse/buy products now"),
  q: z
    .string()
    .optional()
    .describe('Short Kapruka keywords only, e.g. "gift for father", "dad birthday cake", "roses"'),
  category: z.string().optional().describe('Only "Birthday" for birthday cakes — never Flowers or Cakes'),
  excludeCake: z.boolean().optional().describe("True when user says except/not/without cake"),
  relation: z
    .enum(["dad", "mom", "romantic", "none"])
    .optional()
    .describe("Gift recipient relation if clear"),
});

const INTENT_SYSTEM = `You extract Kapruka.com shopping search intent from customer messages.

RULES:
- Fix typos: farther/father, suits/suitable, bday/birthday, gft/gift, flwers/flowers
- Sinhala romanized: tatta/thaththa/taththa=father, amma=mother, "gift ekak one"/"mata ... one"=wants a gift
- Greetings only ("hi", "hey") → shouldSearch=false
- "except cakes" / "not cake" → excludeCake=true, search gifts not cakes
- q must be SHORT keywords (2-4 words), NEVER the user's full sentence
- flowers → q="roses" (never category Flowers)
- father/dad gifts → q="gift for father"
- mother/mom gifts → q="gift for mother"
- birthday cake for dad → q="dad birthday cake", category="Birthday"
- wedding gifts → q="anniversary" (not q="wedding")
- If unsure of q, set shouldSearch=false`;

export type AiSearchIntent = z.infer<typeof SearchIntentSchema>;

function mapAiToSearchParams(intent: AiSearchIntent, message: string): SearchParams | null {
  if (!intent.shouldSearch || !intent.q || intent.q.trim().length < 3) return null;

  const hints = getRelationHints(message);
  const boostTerms = [...hints.boost];
  const excludeTerms = [...hints.exclude];

  if (intent.relation === "dad") {
    boostTerms.push("father", "dad", "him");
    excludeTerms.push("mom", "mother", "bride");
  }
  if (intent.relation === "mom") {
    boostTerms.push("mother", "mom");
    excludeTerms.push("dad", "father");
  }
  if (intent.relation === "romantic") {
    boostTerms.push("rose", "love", "romantic");
  }
  if (intent.excludeCake) {
    excludeTerms.push("cake");
  }

  const q = intent.q.trim();
  const fallbackQs = [
    intent.relation === "dad" ? "dad gift" : undefined,
    intent.relation === "dad" ? "for him gift" : undefined,
    intent.relation === "mom" ? "mom gift" : undefined,
    /rose|flower/i.test(q) ? "red roses" : undefined,
    "gift hamper",
  ].filter((v): v is string => !!v);

  return {
    q,
    category: intent.category,
    boostTerms: [...new Set(boostTerms)],
    excludeTerms: [...new Set(excludeTerms)],
    excludeCake: intent.excludeCake,
    requireCake: !intent.excludeCake && /\bcake\b/i.test(q),
    requireFlower: /rose|flower/i.test(q),
    fallbackQ: fallbackQs[0],
    fallbackQs: [...new Set(fallbackQs)],
    intentId: "ai",
  };
}

// Try Gemini first; fall back to rule-based catalog
export async function resolveSearchParams(message: string): Promise<{
  params: SearchParams | null;
  source: "ai" | "rules" | "none";
}> {
  if (!shouldSearchProducts(message)) {
    return { params: null, source: "none" };
  }

  try {
    const modelId = process.env.GEMINI_MODEL ?? "gemini-2.5-flash-lite";
    const { object } = await generateObject({
      model: google(modelId),
      schema: SearchIntentSchema,
      system: INTENT_SYSTEM,
      prompt: message,
    });

    const params = mapAiToSearchParams(object, message);
    if (params) return { params, source: "ai" };
  } catch (err) {
    console.warn("[intent] Gemini failed, using rules:", err instanceof Error ? err.message : err);
  }

  const params = buildSearchParams(message);
  return { params, source: params ? "rules" : "none" };
}

import type { KaprukaProduct } from "@/types/mcp";
import {
  detectExcludedIntents,
  detectOccasion,
  detectProductIntent,
  detectRelation,
  getRelationHints,
  normalizeUserMessage,
} from "@/lib/product-catalog";

export interface SearchParams {
  q: string;
  category?: string;
  boostTerms: string[];
  excludeTerms: string[];
  requireCake?: boolean;
  requireFlower?: boolean;
  excludeCake?: boolean;
  fallbackQ?: string;
  fallbackQs: string[];
  intentId?: string;
}

const GREETING_ONLY =
  /^(hi|hey|hello|howdy|yo|sup|hola|thanks|thank you|thx|ok|okay|cool|great|nice|bye|goodbye|good morning|good evening|good night|ayubowan|ayubo|what'?s up|how are you|aloo+|ayyo+|ayo+)([\s,!.]+(machan|malli|bro|nangi))?[!.?\s]*$/i;

const SHOPPING_KEYWORDS =
  /cake|flower|gift|hamper|chocolate|birthday|wedding|delivery|colombo|kandy|price|under|rs\.?|lkr|avurudu|vesak|roses|balloon|tea|fruit|grocery|hamper|perishable|anniversary|sympathy|combo|chocolat|perfume|jewelry|watch|toy|phone|laptop|lantern|mug|book/i;

export function shouldSearchProducts(message: string): boolean {
  const q = message.trim();
  if (q.length < 3) return false;
  if (GREETING_ONLY.test(q)) return false;
  if (/track\s+(my\s+)?order/i.test(q)) return false;
  if (SHOPPING_KEYWORDS.test(q)) return true;
  if (/\b(show|find|search|looking for|look for|need|want|buy|get me|suggest|recommend|browse)\b/i.test(q)) {
    return true;
  }
  if (/\b(mata|gema)\b.+\b(one|ganna|penna|hoyanna)\b/i.test(q)) return true;
  return false;
}

// Build Kapruka search params from natural language using product catalog
export function buildSearchParams(message: string): SearchParams | null {
  if (!shouldSearchProducts(message)) return null;

  const raw = normalizeUserMessage(message);
  const excluded = detectExcludedIntents(raw);
  const intent = detectProductIntent(raw, excluded);
  const relation = detectRelation(raw);
  const occasion = detectOccasion(raw);
  const hints = getRelationHints(raw);
  const excludeCake = excluded.has("cake");

  // Relation-specific gift queries work better than generic "gift hamper"
  let productQ = intent?.searchQ ?? (occasion === "wedding" ? "anniversary" : "gift hamper");
  let fallbackQs = [...(intent?.fallbackQs ?? [])];

  if (relation === "dad" && (intent?.id === "gift" || excludeCake || /\bgifts?\b/.test(raw))) {
    productQ = "gift for father";
    fallbackQs = ["dad gift", "for him gift", "gentleman gift", ...fallbackQs];
    hints.boost.push("father", "dad", "him");
  } else if (relation === "mom" && (intent?.id === "gift" || excludeCake)) {
    productQ = "gift for mother";
    fallbackQs = ["mom gift", "mother gift", ...fallbackQs];
    hints.boost.push("mother", "mom");
  }

  const parts = [relation, occasion === "birthday" ? "birthday" : null, productQ].filter(
    Boolean
  ) as string[];
  // For father/mother gifts, use the tuned phrase directly (not "dad gift for father")
  const q =
    relation === "dad" && productQ === "gift for father"
      ? productQ
      : relation === "mom" && productQ === "gift for mother"
        ? productQ
        : parts.join(" ");
  if (q.length < 3) return null;

  let category: string | undefined;
  if (intent?.category && (!intent.categoryIf || intent.categoryIf.test(raw)) && !excludeCake) {
    category = intent.category;
  }

  const boostTerms = [...hints.boost, ...(intent?.boostTerms ?? [])];
  const excludeTerms = [...hints.exclude];
  if (!fallbackQs.includes("gift hamper")) fallbackQs.push("gift hamper");

  let requireCake = false;
  let requireFlower = false;
  if (!excludeCake && (intent?.id === "cake" || /\bcakes?\b/i.test(raw))) {
    requireCake = true;
    boostTerms.push("cake");
  }
  if (excludeCake) {
    excludeTerms.push("cake");
  }
  if (intent?.id === "flowers" || /flower|rose/i.test(raw)) {
    requireFlower = true;
    if (!fallbackQs.includes("roses")) fallbackQs.unshift("roses");
  }

  // Boost "for him" / gentleman when user asks what's suitable
  if (/\b(suitable|suits|suit for)\b/i.test(raw)) {
    boostTerms.push("him", "gentleman", "for him");
  }

  return {
    q,
    category,
    boostTerms: [...new Set(boostTerms)],
    excludeTerms: [...new Set(excludeTerms)],
    requireCake,
    requireFlower,
    excludeCake,
    fallbackQ: fallbackQs[0],
    fallbackQs,
    intentId: intent?.id,
  };
}

// Normalize a raw q string from Gemini through the same catalog
export function normalizeToolSearchQuery(q: string, category?: string): SearchParams {
  const fromMessage = buildSearchParams(q) ?? buildSearchParams(`gift ${q}`);
  if (fromMessage) return fromMessage;

  return {
    q: q.trim(),
    category,
    boostTerms: [],
    excludeTerms: [],
    fallbackQs: ["gift hamper", "roses"],
  };
}

export function rankSearchResults(products: KaprukaProduct[], hints: SearchParams): KaprukaProduct[] {
  const ranked = products
    .map((p) => {
      let score = 0;
      const name = p.name.toLowerCase();
      const id = p.id.toUpperCase();

      if (hints.excludeCake && (id.startsWith("CAKE") || name.includes("cake"))) score -= 20;

      if (hints.requireCake && !id.startsWith("CAKE") && !name.includes("cake")) score -= 10;
      if (hints.requireCake && id.startsWith("CAKE")) score += 3;

      if (hints.requireFlower && id.startsWith("FLOWER")) score += 3;
      if (hints.requireFlower && !id.startsWith("FLOWER") && !name.includes("rose")) score -= 6;

      for (const term of hints.boostTerms) {
        if (name.includes(term)) score += 4;
      }
      for (const term of hints.excludeTerms) {
        if (name.includes(term)) score -= 12;
      }

      return { p, score };
    })
    .filter((x) => x.score > -8)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p);

  return ranked.length > 0 ? ranked : products;
}

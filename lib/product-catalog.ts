/**
 * Kapruka MCP search mappings — verified against mcp.kapruka.com.
 * User words → short q + optional category + fallbacks.
 * Avoid category "Flowers" and "Cakes" (often empty); "Birthday" works for cakes.
 */

export interface ProductIntent {
  id: string;
  /** Words in user message that trigger this intent */
  aliases: string[];
  /** Primary Kapruka search q */
  searchQ: string;
  /** MCP category filter — only set when verified to return results */
  category?: string;
  /** Retry queries if primary returns empty */
  fallbackQs: string[];
  /** Boost product names containing these */
  boostTerms: string[];
  /** Only apply category when occasion word present in message */
  categoryIf?: RegExp;
}

export const PRODUCT_INTENTS: ProductIntent[] = [
  {
    id: "flowers",
    aliases: ["flower", "flowers", "rose", "roses", "bouquet", "mala", "mal"],
    searchQ: "roses",
    fallbackQs: ["red roses", "love gift"],
    boostTerms: ["rose", "roses", "bouquet"],
  },
  {
    id: "cake",
    aliases: ["cake", "cakes"],
    searchQ: "cake",
    category: "Birthday",
    categoryIf: /birthday|dad|mom|father|mother|bday/i,
    fallbackQs: ["chocolate cake", "birthday gift"],
    boostTerms: ["cake"],
  },
  {
    id: "chocolate",
    aliases: ["chocolate", "chocolates"],
    searchQ: "chocolate",
    fallbackQs: ["chocolate gift", "gift hamper"],
    boostTerms: ["chocolate"],
  },
  {
    id: "hamper",
    aliases: ["hamper", "hampers", "gift hamper"],
    searchQ: "hamper",
    fallbackQs: ["gift hamper", "grocery hamper"],
    boostTerms: ["hamper"],
  },
  {
    id: "gift",
    aliases: ["gift", "gifts", "present", "presents", "thagiya", "thagi"],
    searchQ: "gift hamper",
    fallbackQs: ["birthday gift", "love gift", "gift set"],
    boostTerms: ["gift"],
  },
  {
    id: "fruit",
    aliases: ["fruit", "fruits", "fruit basket"],
    searchQ: "fruit",
    fallbackQs: ["fruit basket", "grocery hamper"],
    boostTerms: ["fruit"],
  },
  {
    id: "grocery",
    aliases: ["grocery", "groceries", "food basket"],
    searchQ: "grocery hamper",
    fallbackQs: ["fruit basket", "hamper"],
    boostTerms: ["grocery", "hamper"],
  },
  {
    id: "perfume",
    aliases: ["perfume", "fragrance", "cologne"],
    searchQ: "perfume",
    fallbackQs: ["gift hamper"],
    boostTerms: ["perfume"],
  },
  {
    id: "jewelry",
    aliases: ["jewelry", "jewellery", "necklace", "bracelet"],
    searchQ: "jewelry",
    fallbackQs: ["gift hamper"],
    boostTerms: ["jewelry", "jewellery"],
  },
  {
    id: "watch",
    aliases: ["watch", "watches", "wristwatch"],
    searchQ: "watches",
    fallbackQs: ["watch gift"],
    boostTerms: ["watch"],
  },
  {
    id: "book",
    aliases: ["book", "books"],
    searchQ: "book",
    fallbackQs: ["gift hamper"],
    boostTerms: ["book"],
  },
  {
    id: "toy",
    aliases: ["toy", "toys", "soft toy", "stuffed"],
    searchQ: "toys",
    fallbackQs: ["soft toy", "stuffed toy"],
    boostTerms: ["toy"],
  },
  {
    id: "electronics",
    aliases: ["phone", "mobile", "laptop", "tablet", "electronics", "electronic"],
    searchQ: "phone",
    fallbackQs: ["laptop", "electronics"],
    boostTerms: ["phone", "laptop"],
  },
  {
    id: "vesak",
    aliases: ["vesak", "pansil", "buddha"],
    searchQ: "vesak",
    fallbackQs: ["lantern", "oil lamp"],
    boostTerms: ["vesak", "lantern", "lamp"],
  },
  {
    id: "avurudu",
    aliases: ["avurudu", "aurudu", "new year", "sinhala new year"],
    searchQ: "avurudu hamper",
    fallbackQs: ["avurudu gift", "milk rice", "hamper"],
    boostTerms: ["avurudu"],
  },
  {
    id: "lantern",
    aliases: ["lantern", "oil lamp", "lamp"],
    searchQ: "lantern",
    fallbackQs: ["oil lamp", "vesak"],
    boostTerms: ["lantern", "lamp"],
  },
  {
    id: "balloon",
    aliases: ["balloon", "balloons"],
    searchQ: "balloon",
    fallbackQs: ["birthday gift"],
    boostTerms: ["balloon"],
  },
  {
    id: "combo",
    aliases: ["combo", "combos", "bundle"],
    searchQ: "combo",
    fallbackQs: ["gift hamper"],
    boostTerms: ["combo"],
  },
  {
    id: "card",
    aliases: ["card", "greeting card", "greeting"],
    searchQ: "greeting card",
    fallbackQs: ["birthday gift"],
    boostTerms: ["card"],
  },
  {
    id: "tea",
    aliases: ["tea", "ceylon tea"],
    searchQ: "tea gift",
    fallbackQs: ["gift hamper", "hamper"],
    boostTerms: ["tea"],
  },
  {
    id: "sympathy",
    aliases: ["sympathy", "funeral", "condolence"],
    searchQ: "sympathy gift",
    fallbackQs: ["roses", "flowers"],
    boostTerms: ["sympathy", "wreath"],
  },
  {
    id: "wedding",
    aliases: ["wedding", "marriage", "bride", "groom", "engagement", "couple"],
    searchQ: "anniversary",
    fallbackQs: ["love gift", "roses", "gift hamper"],
    boostTerms: ["wedding", "bride", "anniversary", "couple"],
  },
  {
    id: "anniversary",
    aliases: ["anniversary"],
    searchQ: "anniversary",
    fallbackQs: ["love gift", "roses"],
    boostTerms: ["anniversary"],
  },
  {
    id: "mug",
    aliases: ["mug", "mugs", "cup"],
    searchQ: "mug",
    fallbackQs: ["greeting card", "gift hamper"],
    boostTerms: ["mug", "cup"],
  },
];

/** Relation hints for ranking */
export const RELATION_HINTS: Record<string, { boost: string[]; exclude: string[] }> = {
  dad: { boost: ["dad", "father"], exclude: ["mom", "mother", "mum", "mummy", "bride"] },
  mom: { boost: ["mom", "mother"], exclude: ["dad", "father", "bride"] },
  romantic: { boost: ["rose", "roses", "love", "romantic", "red", "bouquet"], exclude: [] },
  bride: { boost: ["bride", "wedding"], exclude: ["dad", "father"] },
};

export const RELATION_MAP: Record<string, string> = {
  father: "dad",
  daddy: "dad",
  thaththa: "dad",
  thatta: "dad",
  mother: "mom",
  mum: "mom",
  ammi: "mom",
  mummy: "mom",
};

// Common typos in user messages
export function normalizeUserMessage(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\bfarther\b/g, "father")
    .replace(/\bmother's\b/g, "mother");
}

// Product types the user wants to skip (e.g. "except cakes")
export function detectExcludedIntents(raw: string): Set<string> {
  const excluded = new Set<string>();
  if (/\b(except|without|not|no|avoid|excluding)\s+(the\s+)?cakes?\b/i.test(raw)) excluded.add("cake");
  if (/\b(except|without|not|no|avoid)\s+(the\s+)?flowers?\b/i.test(raw)) excluded.add("flowers");
  if (/\b(except|without|not|no|avoid)\s+(the\s+)?chocolates?\b/i.test(raw)) excluded.add("chocolate");
  return excluded;
}

// Detect the best product intent from user message
export function detectProductIntent(raw: string, excluded: Set<string> = new Set()): ProductIntent | null {
  const text = normalizeUserMessage(raw);

  let best: ProductIntent | null = null;
  let bestLen = 0;

  for (const intent of PRODUCT_INTENTS) {
    if (excluded.has(intent.id)) continue;
    for (const alias of intent.aliases) {
      if (text.includes(alias) && alias.length > bestLen) {
        best = intent;
        bestLen = alias.length;
      }
    }
  }

  return best;
}

// Detect relation token for query ordering (dad birthday cake)
export function detectRelation(raw: string): string | null {
  const text = normalizeUserMessage(raw);
  if (/\b(father|dad|daddy|thaththa|thatta)\b/i.test(text)) return "dad";
  if (/\b(mother|mom|mum|ammi|mummy)\b/i.test(text)) return "mom";
  if (/\b(bride)\b/i.test(text)) return "bride";
  if (/\b(groom)\b/i.test(text)) return "groom";
  return null;
}

export function detectOccasion(raw: string): string | null {
  if (/birthday|bday/i.test(raw)) return "birthday";
  if (/wedding|marriage|engagement/i.test(raw)) return "wedding";
  if (/anniversary/i.test(raw)) return "anniversary";
  if (/avurudu|aurudu/i.test(raw)) return "avurudu";
  if (/vesak/i.test(raw)) return "vesak";
  if (/sympathy|funeral|condolence/i.test(raw)) return "sympathy";
  return null;
}

export function getRelationHints(raw: string): { boost: string[]; exclude: string[] } {
  const text = normalizeUserMessage(raw);
  const boost: string[] = [];
  const exclude: string[] = [];

  if (/\b(father|dad|daddy|thaththa|thatta)\b/i.test(text)) {
    boost.push(...RELATION_HINTS.dad.boost);
    exclude.push(...RELATION_HINTS.dad.exclude);
  }
  if (/\b(mother|mom|mum|ammi|mummy)\b/i.test(text)) {
    boost.push(...RELATION_HINTS.mom.boost);
    exclude.push(...RELATION_HINTS.mom.exclude);
  }
  if (/\b(girlfriend|girl friend|boyfriend|boy friend|partner|valentine|wife|husband)\b/i.test(text)) {
    boost.push(...RELATION_HINTS.romantic.boost);
  }
  if (/\b(bride)\b/i.test(text)) {
    boost.push(...RELATION_HINTS.bride.boost);
    exclude.push(...RELATION_HINTS.bride.exclude);
  }

  return { boost, exclude };
}

// Detect how the shopper is writing so Kavya mirrors their style

const SINHALA_SCRIPT = /[\u0D80-\u0DFF]/;
const TANGLISH_HINTS =
  /\b(mata|mage|ekak|deka|denna|one|puluvanda|puluvan|hari|kohomada|kohomath|oyage|mama|amma|thaththa|tatta|taththa|ayyo|ayy|aloo+|machan|malli|nangi|gift|cake|kandy|colombo|avurudu|vesak|mokada|kisima)\b/i;

// Casual hello — no shopping intent yet
const CASUAL_GREETING =
  /^(hi|hey|hello|howdy|yo|sup|hola|ayubowan|ayubo|good morning|good evening|good night|what'?s up|how are you|aloo+|ayyo+|ayo+)([\s,!.]+(machan|malli|bro|nangi))?[!.?\s]*$/i;

export type ReplyStyle = "en" | "tanglish" | "sinhala";

export function isCasualGreeting(text: string): boolean {
  const t = text.trim();
  if (!t) return false;
  if (CASUAL_GREETING.test(t)) return true;
  return /^(machan|malli|bro|nangi)[!.?\s]*$/i.test(t);
}

export function detectReplyStyle(text: string, uiLang: "en" | "si"): ReplyStyle {
  if (SINHALA_SCRIPT.test(text)) return "sinhala";
  if (TANGLISH_HINTS.test(text)) return "tanglish";
  // UI toggle: සිං prefers Sinhala script when message is neutral
  if (uiLang === "si") return "sinhala";
  return "en";
}

export function replyStyleInstruction(style: ReplyStyle, isGreeting = false): string {
  switch (style) {
    case "tanglish":
      return `
REPLY LANGUAGE (mandatory): User wrote in Tanglish/Singlish — reply in the SAME mixed roman style.
- Short, natural, like texting a friend in Sri Lanka
- Mix English + Sinhala words in roman letters (e.g. "Hari!", "me side eke", "balanna")
- You are Kavya from KAPRUKA only — never mention other companies
- NEVER explain what you guessed ("tatta means father") — just respond as if you understood
- NEVER translate their words back to them or comment on typos
- Ask "Mokada oyage one?" (what do YOU want) — NOT "Mokakda Kavya dann one?"
${isGreeting ? `GREETING reply example — user: "alooo machan" → you: "Ayyo machan! 😊 Mama Kavya — Kapruka shopping assistant. Mokada oyage one? Cake, gift, flowers — kisima ekak?"` : `Shopping example — user: "tattata gift ekak one" → you: "Hari! Taththata gift ideas me side eke danna — balanna, kohomath hari ekak hamuwena widiyata! 😊"`}`;
    case "sinhala":
      return `
REPLY LANGUAGE (mandatory): Reply in conversational Sinhala (Unicode script), warm and casual — not formal.
- Do NOT explain translations or show your reasoning about words
Example — user: "තාත්තට තෑග්ගක් ඕනේ" → you: "හරි! තාත්තට gift ideas මේ පැත්තේ — බලන්න, කැමති එකක් තියෙනවද? 😊"`;
    default:
      return `
REPLY LANGUAGE: Clear, warm English. Do not explain how you interpreted their message.`;
  }
}

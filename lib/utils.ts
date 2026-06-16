// Join class names (simple helper)
export function cn(...inputs: (string | false | null | undefined)[]) {
  return inputs.filter(Boolean).join(" ");
}

export function formatLKR(amount: number | null | undefined): string {
  if (amount == null) return "LKR —";
  return `LKR ${amount.toLocaleString("en-LK", { maximumFractionDigits: 0 })}`;
}

export function isPerishable(productId: string): boolean {
  const id = productId.toUpperCase();
  return id.startsWith("CAKE") || id.startsWith("FLOWER") || id.startsWith("COMBO");
}

export function hasSinhalaScript(text: string): boolean {
  return /[\u0D80-\u0DFF]/.test(text);
}

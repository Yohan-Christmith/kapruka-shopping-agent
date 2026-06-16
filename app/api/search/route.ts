import { buildSearchParams } from "@/lib/search-query";
import { searchKaprukaProducts } from "@/lib/kapruka-search";
import type { SearchParams } from "@/lib/search-query";

export async function POST(req: Request) {
  const body = await req.json();

  // Accept full message or pre-built params from client
  const params: SearchParams | null =
    body.hints ??
    buildSearchParams(String(body.message ?? body.q ?? "")) ??
    (body.q ? { q: String(body.q), boostTerms: [], excludeTerms: [], fallbackQs: ["gift hamper"] } : null);

  if (!params || params.q.length < 3) {
    return Response.json({ error: "Query must be at least 3 characters" }, { status: 400 });
  }

  try {
    const products = await searchKaprukaProducts(params);
    return Response.json({ products, query: params.q, intent: params.intentId });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Search failed";
    return Response.json({ error: message, products: [] }, { status: 200 });
  }
}

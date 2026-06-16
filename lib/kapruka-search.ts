import { callKaprukaTool, parseMcpJson } from "@/lib/mcp-client";
import { rankSearchResults, type SearchParams } from "@/lib/search-query";
import type { KaprukaProduct, SearchProductsResult } from "@/types/mcp";

async function mcpSearch(q: string, category?: string): Promise<KaprukaProduct[]> {
  const text = await callKaprukaTool("kapruka_search_products", {
    q,
    limit: 20,
    category,
    include_stubs: false,
    response_format: "json",
    in_stock_only: true,
  });
  const data = parseMcpJson<SearchProductsResult>(text);
  return data.results;
}

/** Run Kapruka search with mapped queries + fallbacks + ranking */
export async function searchKaprukaProducts(params: SearchParams): Promise<KaprukaProduct[]> {
  const attempts = [
    params.q,
    params.fallbackQ,
    ...params.fallbackQs,
    "gift hamper",
  ].filter((v, i, arr): v is string => !!v && v.length >= 3 && arr.indexOf(v) === i);

  let products: KaprukaProduct[] = [];

  for (const attempt of attempts) {
    try {
      // Only use category on the primary query
      const cat = attempt === params.q ? params.category : undefined;
      products = await mcpSearch(attempt, cat);
      if (products.length > 0) break;
    } catch {
      // try next
    }
  }

  if (products.length > 0) {
    products = rankSearchResults(products, params);
  }

  return products.slice(0, 12);
}

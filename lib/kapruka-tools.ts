import { tool } from "ai";
import { z } from "zod";
import { callKaprukaTool, parseMcpJson } from "./mcp-client";
import { searchKaprukaProducts } from "./kapruka-search";
import { normalizeToolSearchQuery } from "./search-query";
import type { CanvasPayload } from "@/types/generative-ui";
import type {
  CheckDeliveryResult,
  CreateOrderResult,
  DeliveryCity,
  KaprukaProduct,
  TrackOrderResult,
} from "@/types/mcp";

// Always request JSON from MCP
async function mcpJson<T>(name: string, args: Record<string, unknown>): Promise<T> {
  const text = await callKaprukaTool(name, { ...args, response_format: "json" });
  return parseMcpJson<T>(text);
}

export type ToolUiResult<T = unknown> = { data: T; ui: CanvasPayload };

export const kaprukaTools = {
  kapruka_search_products: tool({
    description:
      "Search Kapruka products. Use SHORT keywords (e.g. 'dad birthday cake', 'roses') — not full sentences. Avoid category Flowers.",
    inputSchema: z.object({
      q: z.string().min(3).describe("Short search keywords, not a full sentence"),
      category: z.string().optional().describe("Birthday for cakes; never use Flowers"),
      limit: z.number().min(1).max(20).default(12),
      max_price: z.number().optional(),
      in_stock_only: z.boolean().default(false),
    }),
    execute: async ({ q, category, limit }) => {
      const params = normalizeToolSearchQuery(q, category);
      const products = await searchKaprukaProducts(params);
      const data = { results: products.slice(0, limit), applied_filters: { q: params.q, limit } };
      const ui: CanvasPayload = {
        type: "ProductCarousel",
        products,
        query: q,
      };
      return { data, ui } satisfies ToolUiResult<typeof data>;
    },
  }),

  kapruka_get_product: tool({
    description: "Get full details for one product by ID.",
    inputSchema: z.object({
      product_id: z.string().min(3),
    }),
    execute: async ({ product_id }) => {
      const data = await mcpJson<{ product: KaprukaProduct }>("kapruka_get_product", {
        product_id,
      });
      const ui: CanvasPayload = { type: "ProductDetail", product: data.product };
      return { data, ui } satisfies ToolUiResult;
    },
  }),

  kapruka_list_delivery_cities: tool({
    description: "Search deliverable Sri Lankan cities.",
    inputSchema: z.object({
      query: z.string().optional(),
      limit: z.number().min(1).max(25).default(10),
    }),
    execute: async ({ query, limit }) => {
      const data = await mcpJson<{ cities: DeliveryCity[] }>("kapruka_list_delivery_cities", {
        query,
        limit,
      });
      const ui: CanvasPayload = { type: "DeliveryCities", cities: data.cities, query };
      return { data, ui } satisfies ToolUiResult;
    },
  }),

  kapruka_check_delivery: tool({
    description: "Check if delivery is available for city, date, and products.",
    inputSchema: z.object({
      city: z.string(),
      date: z.string().describe("YYYY-MM-DD"),
      product_ids: z.array(z.string()).optional(),
    }),
    execute: async ({ city, date, product_ids }) => {
      const data = await mcpJson<CheckDeliveryResult>("kapruka_check_delivery", {
        city,
        date,
        product_ids,
      });
      const ui: CanvasPayload = { type: "DeliveryFeasibility", result: data };
      return { data, ui } satisfies ToolUiResult<CheckDeliveryResult>;
    },
  }),

  kapruka_create_order: tool({
    description: "Create guest checkout order. Returns 60-min pay link.",
    inputSchema: z.object({
      cart: z.array(
        z.object({
          product_id: z.string(),
          quantity: z.number().min(1).max(99).default(1),
          icing_text: z.string().optional(),
        })
      ),
      recipient: z.object({
        name: z.string(),
        phone: z.string(),
      }),
      delivery: z.object({
        address: z.string(),
        city: z.string(),
        date: z.string(),
        location_type: z.enum(["house", "apartment", "office", "other"]).default("house"),
        instructions: z.string().optional(),
      }),
      sender: z.object({
        name: z.string(),
        anonymous: z.boolean().default(false),
      }),
      gift_message: z.string().optional(),
    }),
    execute: async (params) => {
      const data = await mcpJson<CreateOrderResult>("kapruka_create_order", params);
      const ui: CanvasPayload = { type: "PayNowPanel", order: data };
      return { data, ui } satisfies ToolUiResult<CreateOrderResult>;
    },
  }),

  kapruka_track_order: tool({
    description: "Track order by order_number (post-payment, NOT order_ref).",
    inputSchema: z.object({
      order_number: z.string(),
    }),
    execute: async ({ order_number }) => {
      const data = await mcpJson<TrackOrderResult>("kapruka_track_order", { order_number });
      const ui: CanvasPayload = { type: "OrderTimeline", order: data };
      return { data, ui } satisfies ToolUiResult<TrackOrderResult>;
    },
  }),

  kapruka_list_categories: tool({
    description: "List Kapruka product categories.",
    inputSchema: z.object({
      parent: z.string().optional(),
    }),
    execute: async ({ parent }) => {
      const data = await mcpJson<{ categories: Array<{ name: string; slug: string }> }>(
        "kapruka_list_categories",
        { parent }
      );
      return { data, ui: { type: "welcome" } as CanvasPayload };
    },
  }),
};

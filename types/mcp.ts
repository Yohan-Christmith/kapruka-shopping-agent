// Kapruka MCP response shapes (JSON format)

export interface ProductPrice {
  amount: number | null;
  currency: string;
}

export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
}

export interface KaprukaProduct {
  id: string;
  name: string;
  summary: string;
  price: ProductPrice;
  compare_at_price?: ProductPrice | null;
  in_stock: boolean;
  stock_level: string;
  image_url: string | null;
  category: ProductCategory;
  rating: null;
  ships_internationally: boolean;
  url: string;
}

export interface SearchProductsResult {
  results: KaprukaProduct[];
  next_cursor: string | null;
  applied_filters: { q: string; limit: number; in_stock_only: boolean };
}

export interface DeliveryCity {
  name: string;
  aliases: string[];
}

export interface CheckDeliveryResult {
  available: boolean;
  city: string;
  date: string;
  rate?: { amount: number; currency: string } | null;
  next_available_date?: string | null;
  warning?: string | null;
}

export interface CreateOrderResult {
  order_ref: string;
  checkout_url: string;
  expires_at: string;
  total: { amount: number; currency: string };
  items: Array<{ product_id: string; name: string; quantity: number }>;
}

export interface TrackOrderResult {
  order_number: string;
  status: string;
  status_label: string;
  timeline: Array<{ label: string; date: string; done: boolean }>;
}

import type {
  CheckDeliveryResult,
  CreateOrderResult,
  DeliveryCity,
  KaprukaProduct,
  TrackOrderResult,
} from "./mcp";

// Canvas UI payloads emitted from tool results
export type CanvasPayload =
  | { type: "welcome" }
  | { type: "ProductCarousel"; products: KaprukaProduct[]; query: string }
  | { type: "ProductDetail"; product: KaprukaProduct }
  | { type: "DeliveryCities"; cities: DeliveryCity[]; query?: string }
  | { type: "DeliveryFeasibility"; result: CheckDeliveryResult }
  | { type: "CheckoutForm"; cartCount: number }
  | { type: "PayNowPanel"; order: CreateOrderResult }
  | { type: "OrderTimeline"; order: TrackOrderResult }
  | { type: "ComplementarySuggestions"; products: KaprukaProduct[] }
  | { type: "FallbackSupport"; message: string };

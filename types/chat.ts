export interface CartItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
  currency: string;
  imageUrl?: string | null;
  icingText?: string;
}

export interface CheckoutDetails {
  recipientName: string;
  recipientPhone: string;
  address: string;
  city: string;
  deliveryDate: string;
  locationType: "house" | "apartment" | "office" | "other";
  instructions?: string;
  senderName: string;
  senderAnonymous: boolean;
  giftMessage?: string;
}

export interface SessionState {
  cart: CartItem[];
  checkout?: Partial<CheckoutDetails>;
  language: "en" | "si";
}

/** Client for gift cards: buy, pay by card, view the card. */
import { API_BASE } from "./api";

export interface GiftCardPublic {
  number: string;
  /** "PendingPayment" | "Active" | "Redeemed" | "Void" */
  status: string;
  amount: number;
  label?: string | null;
  buyerName: string;
  recipientName: string;
  message?: string | null;
  /** Only once paid. */
  code?: string | null;
  paidAt?: string | null;
  expiresAt?: string | null;
  redeemedAt?: string | null;
}

export interface GiftCardCheckout {
  number: string;
  token: string;
  amount: number;
}

export interface GiftCardPayment {
  isSuccess: boolean;
  errorMessage?: string;
  paymentIntentId?: string;
  clientSecret?: string;
  amount: number;
  currency?: string;
}

export interface GiftCardPurchase {
  amount: number;
  label?: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone?: string;
  recipientName: string;
  recipientEmail?: string;
  sendToRecipient: boolean;
  message?: string;
}

export const GIFT_MIN = 5_000;
export const GIFT_MAX = 500_000;

/** Presets shown on the buy page: car prices (SUVs pay the difference on the day). */
export const GIFT_PRESETS: { label: string; amount: number; note: string }[] = [
  { label: "1-Year Ceramic Coating", amount: 60_000, note: "Gyeon coating, polish included" },
  { label: "3-Year Ceramic Coating", amount: 100_000, note: "Our longest-lasting protection" },
  { label: "Platinum Detail", amount: 45_000, note: "Full inside and out" },
  { label: "Gold Detail", amount: 27_995, note: "Our most popular detail" },
];

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, { ...init, headers: { "Content-Type": "application/json" } });
  } catch {
    throw new Error("We couldn't reach the server. Check your connection and try again.");
  }
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 429) throw new Error("Too many tries. Wait a minute and try again.");
    throw new Error(body?.message ?? `Something went wrong (${res.status}).`);
  }
  return body as T;
}

export const purchaseGiftCard = (p: GiftCardPurchase) =>
  call<GiftCardCheckout>("/giftcards/purchase", { method: "POST", body: JSON.stringify(p) });
export const getGiftCard = (token: string) => call<GiftCardPublic>(`/giftcards/card/${encodeURIComponent(token)}`);
export const createGiftCardPayment = (token: string) =>
  call<GiftCardPayment>(`/giftcards/card/${encodeURIComponent(token)}/pay`, { method: "POST" });
export const confirmGiftCardPayment = (paymentIntentId: string) =>
  call<GiftCardPayment>(`/giftcards/payments/confirm/${encodeURIComponent(paymentIntentId)}`, { method: "POST" });

export const isEmail = (s: string) => /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(s.trim());
export const jmd = (n: number) => `J$${Math.round(n).toLocaleString()}`;

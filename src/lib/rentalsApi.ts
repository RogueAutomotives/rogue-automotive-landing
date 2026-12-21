/**
 * Client for the rentals API — fleet pricing, availability, bookings and the
 * tokenized payment page. The API is the pricing/availability authority; the
 * static FLEET in rentalFleet.ts stays the content source (photos, blurbs).
 */
import { API_BASE } from "./api";

export interface ApiRentalCar {
  id: string;
  slug: string;
  name: string;
  type: string;
  pricePerDay: number;
  securityDeposit: number;
  /** Minimum rental length in days for online bookings (default 3). */
  minRentalDays: number;
  isActive: boolean;
}

export interface BlockedRange {
  start: string;
  end: string;
}

export interface RentalPricing {
  days: number;
  pricePerDay: number;
  rentalSubtotal: number;
  securityDeposit: number;
  depositDue: number;
  totalWithSecurity: number;
}

export interface RentalPayPage {
  bookingId: string;
  carName: string;
  carSlug: string;
  startDate: string;
  endDate: string;
  customerFirstName: string;
  pricing: RentalPricing;
  /** "Unpaid" | "DepositPaid" | "FullyPaid" | "FullyPaidWithSecurity" */
  paymentState: string;
  status: string;
  amountPaidOnline: number;
  balanceWithSecurity: number;
  /** Security deposit when paying 100% up front (20% incentive off; full amount once anything is paid). */
  fullPaymentSecurityDeposit: number;
  /** What paying everything now saves on the security deposit (0 when ineligible). */
  fullPaymentSavings: number;
  /** Deposit is settled with us at pickup, so it's excluded from this payment. */
  securityDepositInPerson: boolean;
  /** Deposit to bring to pickup (0 unless securityDepositInPerson). */
  securityDueAtPickup: number;
  /** True when a cancellation request is pending staff review. */
  cancellationRequested: boolean;
  isExpired: boolean;
}

export interface RequestCancellationResult {
  isSuccess: boolean;
  errorMessage?: string;
  /** True when the booking was cancelled outright (nothing was paid). */
  cancelledImmediately: boolean;
  refundEstimate: number;
  policyDescription?: string;
}

export interface CreateRentalBookingRequest {
  carSlug: string;
  startDate: string;
  endDate: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  notes?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  referrer?: string;
}

export interface CreateRentalBookingResult {
  isSuccess: boolean;
  errorMessage?: string;
  bookingId: string;
  token: string;
  pricing: RentalPricing;
}

export interface RentalPaymentIntent {
  isSuccess: boolean;
  errorMessage?: string;
  paymentIntentId: string;
  clientSecret: string;
  amount: number;
  currency: string;
}

export interface ConfirmRentalPaymentResult {
  isSuccess: boolean;
  errorMessage?: string;
  bookingId: string;
  status?: string;
  paymentState?: string;
  datesUnavailable?: boolean;
  refunded?: boolean;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const message =
      (data as { message?: string } | null)?.message ??
      "Something went wrong — please try again.";
    throw new Error(message);
  }
  return data as T;
}

export const getRentalCars = () => request<ApiRentalCar[]>("/rentals/cars");

export const getRentalAvailability = (slug: string) =>
  request<{ slug: string; blocked: BlockedRange[] }>(`/rentals/cars/${slug}/availability`);

export const createRentalBooking = (body: CreateRentalBookingRequest) =>
  request<CreateRentalBookingResult>("/rentals/bookings", {
    method: "POST",
    body: JSON.stringify(body),
  });

export const getRentalPayPage = (token: string) =>
  request<RentalPayPage>(`/rentals/pay/${encodeURIComponent(token)}`);

export const createRentalPayment = (token: string, option: "Deposit50" | "FullWithSecurity") =>
  request<RentalPaymentIntent>("/rentalpayments/create", {
    method: "POST",
    body: JSON.stringify({ token, option }),
  });

export const requestRentalCancellation = (token: string, reason?: string) =>
  request<RequestCancellationResult>(
    `/rentals/pay/${encodeURIComponent(token)}/request-cancellation`,
    { method: "POST", body: JSON.stringify({ reason }) }
  );

export const confirmRentalPayment = (paymentIntentId: string) =>
  request<ConfirmRentalPaymentResult>(
    `/rentalpayments/confirm/${encodeURIComponent(paymentIntentId)}`,
    { method: "POST" }
  );

export interface RentalContractPage {
  isFound: boolean;
  isExpired: boolean;
  isSigned: boolean;
  isVoided: boolean;
  /** Plain text; blank lines = paragraphs, lines starting "## " = headings. */
  contractText: string;
  carName: string;
  customerName: string;
  startDate: string;
  endDate: string;
  rentalSubtotal: number;
  securityDeposit: number;
  signedAt?: string | null;
  hasLicenceUpload: boolean;
  licenceInPerson: boolean;
}

export interface SignContractResult {
  isSuccess: boolean;
  errorMessage?: string;
  signedAt?: string;
}

export const getRentalContract = (token: string) =>
  request<RentalContractPage>(`/rentals/contract/${encodeURIComponent(token)}`);

export const signRentalContract = (
  token: string,
  body: { signatureImage: string; signedByName: string; agreedToTerms: boolean }
) =>
  request<SignContractResult>(`/rentals/contract/${encodeURIComponent(token)}/sign`, {
    method: "POST",
    body: JSON.stringify(body),
  });

/** Multipart upload — no JSON content-type header (browser sets the boundary). */
export const uploadDriversLicence = async (token: string, file: File) => {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(
    `${API_BASE}/rentals/contract/${encodeURIComponent(token)}/licence`,
    { method: "POST", body: form }
  );
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(
      (data as { message?: string } | null)?.message ??
        "Could not upload your licence — please try again."
    );
  }
};

export const setLicenceInPerson = (token: string) =>
  request<{ isSuccess: boolean }>(
    `/rentals/contract/${encodeURIComponent(token)}/licence-in-person`,
    { method: "POST" }
  );

export const formatJmd = (n: number) => `J$${Math.round(n).toLocaleString()}`;

/** Share of the rental subtotal that secures a booking. Must match the API's
 *  RentalBookingHelpers.DEPOSIT_RATE (30% since 2026-12-21; was 50%). */
export const RENTAL_DEPOSIT_RATE = 0.3;

export const STRIPE_PUBLISHABLE_KEY: string =
  (import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY as string | undefined) ?? "";

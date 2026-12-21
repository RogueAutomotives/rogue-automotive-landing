/**
 * Stripe Elements card form for rental payments. Wraps <PaymentElement> with
 * the confirm-on-submit flow: client-side confirmPayment (no redirect for
 * cards) → server-side /rentalpayments/confirm → onResult.
 */
import { useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { Loader2, Lock, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/metaPixel";
import { whatsappUrl } from "@/lib/links";
import {
  confirmRentalPayment,
  formatJmd,
  STRIPE_PUBLISHABLE_KEY,
  type ConfirmRentalPaymentResult,
} from "@/lib/rentalsApi";

const stripePromise = STRIPE_PUBLISHABLE_KEY ? loadStripe(STRIPE_PUBLISHABLE_KEY) : null;

interface Props {
  clientSecret: string;
  amount: number;
  onResult: (result: ConfirmRentalPaymentResult) => void;
  /** Called when the bank or our fraud rules refused the card (not a typo). */
  onDeclined?: () => void;
}

/** Decline codes where the bank said no: retrying the same card won't help. */
const BANK_REFUSED = new Set([
  "do_not_honor", "generic_decline", "transaction_not_allowed", "service_not_allowed",
  "card_not_supported", "restricted_card", "insufficient_funds", "card_velocity_exceeded",
  "withdrawal_count_limit_exceeded", "lost_card", "stolen_card", "pickup_card",
]);
const BLOCKED_BY_US = new Set(["fraudulent", "merchant_blacklist"]);

/**
 * Stripe's own text ("Your card was declined.") leaves Jamaican customers stuck.
 * Say what usually happened and what to do instead. Mirrors the API's
 * PaymentFailure.Explain.
 */
export function declineMessage(code?: string, declineCode?: string): { text: string; refused: boolean } | null {
  const key = (declineCode || code || "").toLowerCase();
  if (BLOCKED_BY_US.has(key)) {
    return {
      refused: true,
      text: "We couldn't complete this payment. Your card is most likely fine. Pay by bank transfer below, or message us on WhatsApp and we'll sort it out.",
    };
  }
  if (BANK_REFUSED.has(key) || key === "card_declined") {
    return {
      refused: true,
      text: "Your bank blocked this payment. Jamaican banks often block online charges to overseas payment processors. Call your bank to allow it and try again, pay by bank transfer below, or message us on WhatsApp.",
    };
  }
  return null;
}

function InnerForm({ amount, onResult, onDeclined }: Omit<Props, "clientSecret">) {
  const stripe = useStripe();
  const elements = useElements();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [refused, setRefused] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setSubmitting(true);
    setError("");
    setRefused(false);

    const { error: stripeError, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: window.location.href },
      redirect: "if_required",
    });

    if (stripeError) {
      const friendly = declineMessage(stripeError.code, stripeError.decline_code);
      setError(friendly?.text ?? stripeError.message ?? "Payment failed — please try again.");
      if (friendly?.refused) {
        setRefused(true);
        onDeclined?.();
      }
      setSubmitting(false);
      return;
    }

    if (paymentIntent?.status === "succeeded" || paymentIntent?.status === "processing") {
      try {
        const result = await confirmRentalPayment(paymentIntent.id);
        // The money actually taken (the deposit), not the rental total.
        trackEvent("Purchase", { content_type: "rental", value: amount, currency: "JMD" });
        onResult(result);
      } catch (err) {
        // Money may already be captured; the server confirm is idempotent —
        // let the customer retry rather than re-charging.
        setError(
          err instanceof Error
            ? `${err.message} If you were charged, your booking is safe — try refreshing this page.`
            : "We couldn't verify the payment — refresh this page to check your booking status."
        );
        setSubmitting(false);
      }
      return;
    }

    setError("Payment was not completed — please try again.");
    setSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      <PaymentElement />
      {error && (
        <p className="text-sm text-rogue-red mt-3" role="alert">
          {error}
        </p>
      )}
      {refused && (
        <a
          href={whatsappUrl("Hi Rogue Automotive, my card was declined paying for my rental. Can I pay another way?")}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex items-center text-sm font-semibold text-rogue-red hover:underline"
        >
          <MessageCircle className="h-4 w-4 mr-1.5" /> Message us on WhatsApp
        </a>
      )}
      <Button
        type="submit"
        disabled={!stripe || submitting}
        className="w-full mt-5 bg-rogue-red hover:bg-rogue-red-dark text-white font-montserrat font-semibold py-6 rounded-full disabled:opacity-70"
      >
        {submitting ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processing…
          </>
        ) : (
          <>
            <Lock className="mr-2 h-4 w-4" /> Pay {formatJmd(amount)}
          </>
        )}
      </Button>
      <p className="text-xs text-rogue-slate text-center mt-3">
        Payments are processed securely by Stripe. We never see your card details.
      </p>
    </form>
  );
}

export default function RentalStripeForm({ clientSecret, amount, onResult, onDeclined }: Props) {
  if (!stripePromise) {
    return (
      <p className="text-sm text-rogue-red">
        Online payment is temporarily unavailable — please contact us on WhatsApp instead.
      </p>
    );
  }
  return (
    <Elements
      stripe={stripePromise}
      options={{
        clientSecret,
        appearance: {
          variables: {
            colorPrimary: "#dc2626",
            fontFamily: "Roboto, system-ui, sans-serif",
            borderRadius: "8px",
          },
        },
      }}
    >
      <InnerForm amount={amount} onResult={onResult} onDeclined={onDeclined} />
    </Elements>
  );
}

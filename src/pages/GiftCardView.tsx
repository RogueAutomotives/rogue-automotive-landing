/**
 * A gift card's own page — /gift-cards/card/:token (the buyer's link).
 *
 * Unpaid: pay by card; if the bank refuses it, offer a bank transfer that staff
 * confirm in the portal. Paid: the printable card with its code. The code only
 * comes from the API once the card is paid.
 */
import { useCallback, useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Building2, CheckCircle2, Loader2, MessageCircle, Printer, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import SubPageNav from "@/components/SubPageNav";
import Footer from "@/components/Footer";
import GiftCardStripeForm from "@/components/GiftCardStripeForm";
import { GiftPreview } from "@/pages/GiftCards";
import { BANK_TRANSFER, CONTACT, whatsappUrl } from "@/lib/links";
import { createGiftCardPayment, getGiftCard, jmd, type GiftCardPublic } from "@/lib/giftCardsApi";

const fmtDate = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-JM", { day: "numeric", month: "long", year: "numeric" }) : "";

const GiftCardView = () => {
  const { token = "" } = useParams<{ token: string }>();
  const [card, setCard] = useState<GiftCardPublic | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [intent, setIntent] = useState<{ clientSecret: string; amount: number } | null>(null);
  const [intentError, setIntentError] = useState("");
  const [cardFailed, setCardFailed] = useState(false);
  const [justPaid, setJustPaid] = useState(false);

  const load = useCallback(
    () =>
      getGiftCard(token)
        .then(setCard)
        .catch((e) => setLoadError(e instanceof Error ? e.message : "Gift card not found")),
    [token],
  );

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, [load]);

  // Start the card payment as soon as an unpaid card loads.
  useEffect(() => {
    if (card?.status !== "PendingPayment" || intent) return;
    createGiftCardPayment(token)
      .then((p) => {
        if (p.clientSecret) setIntent({ clientSecret: p.clientSecret, amount: p.amount });
        else setIntentError(p.errorMessage ?? "Card payment is unavailable right now.");
      })
      .catch((e) => setIntentError(e instanceof Error ? e.message : "Card payment is unavailable right now."));
  }, [card?.status, intent, token]);

  const onPaid = async () => {
    setJustPaid(true);
    await load();
  };

  const body = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center py-24" role="status">
          <Loader2 className="h-8 w-8 animate-spin text-rogue-red" />
        </div>
      );
    }
    if (loadError || !card) {
      return (
        <Status
          icon={<XCircle className="h-14 w-14 text-rogue-red" />}
          title="Gift card not found"
          text="Check the link in your email, or message us and we'll help."
        />
      );
    }
    if (card.status === "Void") {
      return (
        <Status
          icon={<XCircle className="h-14 w-14 text-rogue-red" />}
          title="This gift card was cancelled"
          text="Message us if you think this is a mistake."
        />
      );
    }

    if (card.status === "PendingPayment") {
      const bankShown = cardFailed || !!intentError;
      return (
        <div className="grid lg:grid-cols-2 gap-8 items-start">
          <GiftPreview amount={card.amount} label={card.label} to={card.recipientName} from={card.buyerName} message={card.message} />
          <Card className="border-0 shadow-lg">
            <CardContent className="p-6">
              <h1 className="text-xl font-montserrat font-bold text-rogue-charcoal">Pay for your gift card</h1>
              <p className="text-sm text-rogue-slate mt-1 mb-5">
                {jmd(card.amount)} · Ref {card.number}. The gift code is emailed the moment it's paid.
              </p>
              {intent ? (
                <GiftCardStripeForm
                  clientSecret={intent.clientSecret}
                  amount={intent.amount}
                  onPaid={onPaid}
                  onFailed={() => setCardFailed(true)}
                />
              ) : intentError ? (
                <p className="text-sm text-rogue-red">{intentError}</p>
              ) : (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-rogue-red" />
                </div>
              )}
              {bankShown && <BankTransfer amount={card.amount} number={card.number} />}
            </CardContent>
          </Card>
        </div>
      );
    }

    // Paid (Active) or already used.
    const used = card.status === "Redeemed";
    return (
      <div className="max-w-xl mx-auto">
        {justPaid && (
          <div className="flex items-start gap-3 rounded-xl bg-green-50 border border-green-200 p-4 mb-6 print:hidden">
            <CheckCircle2 className="h-6 w-6 text-green-600 shrink-0" />
            <p className="text-sm text-green-900">
              Paid, thank you! We've emailed the gift card to you
              {card.recipientName ? ` (and to ${card.recipientName} if you asked us to)` : ""}. You can also print it
              below.
            </p>
          </div>
        )}
        <GiftPreview
          amount={card.amount}
          label={card.label}
          to={card.recipientName}
          from={card.buyerName}
          message={card.message}
          code={used ? null : card.code}
          footer={
            used
              ? `Used on ${fmtDate(card.redeemedAt)}. Thank you!`
              : `Valid until ${fmtDate(card.expiresAt)} · Ref ${card.number}`
          }
        />
        {!used && (
          <>
            <div className="mt-6 text-sm text-rogue-charcoal leading-relaxed">
              <h2 className="font-montserrat font-bold text-base mb-2">How to use it</h2>
              <p>
                Book a detail or ceramic coating by WhatsApp or call on {CONTACT.phone} and quote the gift code. The card's
                value comes off the bill. If the service costs more, the difference is paid on the day.
              </p>
              <p className="text-xs text-rogue-slate mt-2">
                One-time use. Not exchangeable for cash. Keep the code private: anyone with it can use the card.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 mt-6 print:hidden">
              <Button
                type="button"
                onClick={() => window.print()}
                className="flex-1 bg-rogue-red hover:bg-rogue-red-dark text-white font-montserrat font-semibold rounded-full py-6"
              >
                <Printer className="h-4 w-4 mr-2" /> Print
              </Button>
              <a
                className="flex-1"
                href={whatsappUrl(`Hi Rogue Automotive, I'd like to book using my gift card ${card.code}.`)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button
                  type="button"
                  variant="outline"
                  className="w-full rounded-full border-slate-300 font-montserrat font-semibold py-6"
                >
                  <MessageCircle className="h-4 w-4 mr-2" /> Book on WhatsApp
                </Button>
              </a>
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <>
      <Helmet>
        <title>Your gift card | Rogue Automotive</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <div className="min-h-screen bg-rogue-light font-roboto">
        <div className="print:hidden">
          <SubPageNav />
        </div>
        <div className="container mx-auto px-4 sm:px-6 py-10 sm:py-14 max-w-5xl">
          <Link
            to="/gift-cards"
            className="inline-flex items-center text-sm font-montserrat font-semibold text-rogue-slate hover:text-rogue-red transition-colors mb-8 print:hidden"
          >
            <ArrowLeft className="h-4 w-4 mr-1.5" /> Gift cards
          </Link>
          {body()}
        </div>
        <div className="print:hidden">
          <Footer />
        </div>
      </div>
    </>
  );
};

/** Shown only after the card is refused (or card payment can't start). */
function BankTransfer({ amount, number }: { amount: number; number: string }) {
  if (!BANK_TRANSFER.accountNumber.trim()) return null;
  const rows: [string, string][] = [
    ["Bank", BANK_TRANSFER.bank],
    ["Branch", BANK_TRANSFER.branch],
    ["Account type", BANK_TRANSFER.accountType],
    ["Account name", BANK_TRANSFER.accountName],
    ["Account number", BANK_TRANSFER.accountNumber],
    ["Amount", jmd(amount)],
    ["Reference", number],
  ];
  return (
    <div className="rounded-xl border border-slate-200 mt-6 p-4">
      <p className="inline-flex items-center font-montserrat font-semibold text-rogue-charcoal text-sm mb-2">
        <Building2 className="h-4 w-4 mr-2 text-rogue-red" /> Pay by bank transfer instead
      </p>
      <dl className="text-sm divide-y divide-slate-100">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 py-1.5">
            <dt className="text-rogue-slate">{k}</dt>
            <dd className="font-medium text-rogue-charcoal text-right select-all">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs text-rogue-slate mt-3">
        Send us the receipt. We email the gift card as soon as the transfer reaches us, usually the same day.
      </p>
      <a
        href={whatsappUrl(`Hi Rogue Automotive, I've sent a bank transfer of ${jmd(amount)} for gift card ${number}. Here's my receipt:`)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex w-full items-center justify-center rounded-full bg-[#25D366] hover:bg-[#1ebe5b] text-white font-montserrat font-semibold text-sm py-3"
      >
        <MessageCircle className="h-4 w-4 mr-2" /> Send receipt on WhatsApp
      </a>
    </div>
  );
}

function Status({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <Card className="border-0 shadow-lg max-w-xl mx-auto">
      <CardContent className="p-8 flex flex-col items-center text-center">
        {icon}
        <h1 className="text-2xl font-montserrat font-bold text-rogue-charcoal mt-4 mb-2">{title}</h1>
        <p className="text-rogue-slate">{text}</p>
        <a href={whatsappUrl("Hi Rogue Automotive, about my gift card.")} target="_blank" rel="noopener noreferrer" className="mt-6">
          <Button variant="outline" className="rounded-full border-slate-300 font-montserrat font-semibold">
            <MessageCircle className="mr-2 h-4 w-4" /> Message us on WhatsApp
          </Button>
        </a>
      </CardContent>
    </Card>
  );
}

export default GiftCardView;
